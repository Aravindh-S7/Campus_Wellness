package com.campuswellness.ui.checkin

import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Close
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.campuswellness.data.model.CheckInAnswer
import com.campuswellness.data.model.CheckInSubmission
import com.campuswellness.data.model.Question
import com.campuswellness.ui.theme.DarkBlue
import com.campuswellness.ui.theme.Gray500
import com.campuswellness.ui.theme.Teal
import com.campuswellness.ui.theme.WarmWhite
import com.campuswellness.ui.theme.WarmWhiteDark

// PHQ-4/GAD-2 inspired questions (matches backend)
private val sampleQuestions = listOf(
    Question(
        id = "Q1",
        text = "Over the last 2 weeks, how often have you felt nervous, anxious, or on edge?",
        options = listOf(
            com.campuswellness.data.model.Option("Not at all", 0),
            com.campuswellness.data.model.Option("Several days", 1),
            com.campuswellness.data.model.Option("More than half the days", 2),
            com.campuswellness.data.model.Option("Nearly every day", 3)
        ),
        instrument = "GAD-2",
        measures = "Anxiety"
    ),
    Question(
        id = "Q2",
        text = "Over the last 2 weeks, how often have you not been able to stop or control worrying?",
        options = listOf(
            com.campuswellness.data.model.Option("Not at all", 0),
            com.campuswellness.data.model.Option("Several days", 1),
            com.campuswellness.data.model.Option("More than half the days", 2),
            com.campuswellness.data.model.Option("Nearly every day", 3)
        ),
        instrument = "GAD-2",
        measures = "Anxiety"
    ),
    Question(
        id = "Q3",
        text = "Over the last 2 weeks, how often have you felt down, depressed, or hopeless?",
        options = listOf(
            com.campuswellness.data.model.Option("Not at all", 0),
            com.campuswellness.data.model.Option("Several days", 1),
            com.campuswellness.data.model.Option("More than half the days", 2),
            com.campuswellness.data.model.Option("Nearly every day", 3)
        ),
        instrument = "PHQ-2",
        measures = "Depression"
    ),
    Question(
        id = "Q4",
        text = "Over the last 2 weeks, how often have you had little interest or pleasure in doing things?",
        options = listOf(
            com.campuswellness.data.model.Option("Not at all", 0),
            com.campuswellness.data.model.Option("Several days", 1),
            com.campuswellness.data.model.Option("More than half the days", 2),
            com.campuswellness.data.model.Option("Nearly every day", 3)
        ),
        instrument = "PHQ-2",
        measures = "Depression"
    ),
    Question(
        id = "Q5",
        text = "Over the last 2 weeks, how often have you had thoughts that you would be better off dead or of hurting yourself?",
        options = listOf(
            com.campuswellness.data.model.Option("Not at all", 0),
            com.campuswellness.data.model.Option("Several days", 1),
            com.campuswellness.data.model.Option("More than half the days", 2),
            com.campuswellness.data.model.Option("Nearly every day", 3)
        ),
        instrument = "PHQ-9 item 9",
        measures = "Self-harm"
    )
)

@Composable
fun CheckInScreen(
    viewModel: CheckInViewModel,
    onComplete: () -> Unit,
    onBack: () -> Unit
) {
    var currentIndex by remember { mutableIntStateOf(0) }
    val answers = remember { mutableStateListOf<CheckInAnswer>() }
    val isSubmitting by viewModel.submitting.collectAsState()
    val errorMessage by viewModel.error.collectAsState()
    val questions = remember { sampleQuestions }

    if (isSubmitting) {
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(WarmWhite),
            contentAlignment = Alignment.Center
        ) {
            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                CircularProgressIndicator(color = Teal, strokeWidth = 3.dp)
                Spacer(modifier = Modifier.height(16.dp))
                Text(
                    text = "Submitting to server for scoring...",
                    fontSize = 16.sp,
                    color = DarkBlue
                )
                errorMessage?.let {
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = it,
                        fontSize = 14.sp,
                        color = MaterialTheme.colorScheme.error
                    )
                }
            }
        }
        return
    }

    if (currentIndex >= questions.size) {
        // All questions answered — SUBMIT TO BACKEND for scoring
        // The backend calculateTier() is the single source of truth
        val submission = CheckInSubmission(answers = answers.toList())
        viewModel.submitCheckIn(submission) {
            // Result stored in CheckInResultHolder by ViewModel
            onComplete()
        }
        return
    }

    val question = questions[currentIndex]
    val progress = (currentIndex.toFloat() / questions.size)

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmWhite)
            .padding(24.dp)
    ) {
        // Top bar
        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onBack) {
                Icon(
                    imageVector = Icons.Default.ArrowBack,
                    contentDescription = "Back",
                    tint = DarkBlue
                )
            }
            Spacer(modifier = Modifier.width(8.dp))
            Text(
                text = "${currentIndex + 1} of ${questions.size}",
                fontSize = 16.sp,
                color = Gray500,
                modifier = Modifier.weight(1f)
            )
            IconButton(onClick = { onBack() }) {
                Icon(
                    imageVector = Icons.Default.Close,
                    contentDescription = "Cancel",
                    tint = Gray500
                )
            }
        }

        Spacer(modifier = Modifier.height(8.dp))

        LinearProgressIndicator(
            progress = { progress },
            modifier = Modifier
                .fillMaxWidth()
                .height(6.dp)
                .clip(RoundedCornerShape(3.dp)),
            color = Teal,
            trackColor = WarmWhiteDark,
        )

        Spacer(modifier = Modifier.height(40.dp))

        // Question
        Text(
            text = question.text,
            fontSize = 22.sp,
            fontWeight = FontWeight.SemiBold,
            color = DarkBlue,
            lineHeight = 30.sp
        )

        Spacer(modifier = Modifier.height(8.dp))

        // Instrument label
        Text(
            text = "${question.instrument} — ${question.measures}",
            fontSize = 12.sp,
            color = Gray500
        )

        Spacer(modifier = Modifier.height(24.dp))

        // Options
        Column(
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState()),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            question.options.forEach { option ->
                val isSelected = answers.lastOrNull { it.questionId == question.id }
                    ?.value == option.value

                OptionCard(
                    text = option.label,
                    isSelected = isSelected,
                    onClick = {
                        // Remove existing answer for this question
                        answers.removeAll { it.questionId == question.id }
                        // Add new answer
                        answers.add(
                            CheckInAnswer(
                                questionId = question.id,
                                value = option.value
                            )
                        )
                        // Move to next question
                        currentIndex++
                    }
                )
            }
        }
    }
}

@Composable
private fun OptionCard(
    text: String,
    isSelected: Boolean,
    onClick: () -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(if (isSelected) Teal.copy(alpha = 0.1f) else WarmWhiteDark)
            .border(
                width = if (isSelected) 2.dp else 1.dp,
                color = if (isSelected) Teal else Gray500.copy(alpha = 0.3f),
                shape = RoundedCornerShape(12.dp)
            )
            .clickable { onClick() }
            .padding(16.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Box(
            modifier = Modifier
                .size(24.dp)
                .clip(CircleShape)
                .background(if (isSelected) Teal else WarmWhite)
                .border(2.dp, if (isSelected) Teal else Gray500, CircleShape),
            contentAlignment = Alignment.Center
        ) {
            if (isSelected) {
                Icon(
                    imageVector = Icons.Default.Check,
                    contentDescription = null,
                    tint = WarmWhite,
                    modifier = Modifier.size(16.dp)
                )
            }
        }

        Spacer(modifier = Modifier.width(16.dp))

        Text(
            text = text,
            fontSize = 16.sp,
            color = DarkBlue,
            modifier = Modifier.animateContentSize()
        )
    }
}
