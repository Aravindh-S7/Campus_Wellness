package com.campuswellness.ui.checkin

import androidx.compose.foundation.background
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
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Info
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.campuswellness.data.model.CheckInResult
import com.campuswellness.ui.theme.DarkBlue
import com.campuswellness.ui.theme.Gray500
import com.campuswellness.ui.theme.TierGreen
import com.campuswellness.ui.theme.TierRed
import com.campuswellness.ui.theme.TierYellow
import com.campuswellness.ui.theme.Teal
import com.campuswellness.ui.theme.WarmWhite
import com.campuswellness.ui.theme.WarmWhiteDark

@Composable
fun CheckInResultScreen(
    onDone: () -> Unit,
    onResources: () -> Unit,
    onAmberEscalation: () -> Unit = {},
    onRedEscalation: () -> Unit = {}
) {
    // Read the server-issued result from the holder — NEVER compute locally
    val result = CheckInResultHolder.consume()

    if (result == null) {
        // No result available — should not happen, but handle gracefully
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(WarmWhite)
                .padding(24.dp),
            contentAlignment = Alignment.Center
        ) {
            Text(
                text = "No check-in result available",
                fontSize = 18.sp,
                color = DarkBlue
            )
        }
        return
    }

    val tier = result.tier
    val score = result.totalScore

    val (label, description, tierColor) = when (tier) {
        "green" -> Triple(
            "Feeling Good",
            "You seem to be doing well. Keep maintaining your positive habits!",
            TierGreen
        )
        "amber" -> Triple(
            "A Little Stressed",
            "Some stress is normal. Consider trying a quick grounding exercise or talking to a peer.",
            TierYellow
        )
        "red" -> Triple(
            "Needs Immediate Attention",
            "You may benefit from talking to someone right now. Help is available.",
            TierRed
        )
        else -> Triple(
            "Check-in Complete",
            "Thank you for sharing how you're feeling.",
            Teal
        )
    }

    val resources = when (tier) {
        "green" -> listOf("Mindfulness Tips", "Study Schedule Tips", "Self-Help Resources")
        "amber" -> listOf("Breathing Exercises", "Peer Support Chat", "Campus Counseling Info")
        "red" -> listOf("Crisis Helpline", "Peer Support Chat", "Campus Counseling", "Emergency Contact")
        else -> emptyList()
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmWhite)
            .verticalScroll(rememberScrollState())
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Spacer(modifier = Modifier.height(32.dp))

        // Tier circle — shows server-issued score
        Box(
            modifier = Modifier
                .size(120.dp)
                .clip(CircleShape)
                .background(tierColor.copy(alpha = 0.2f)),
            contentAlignment = Alignment.Center
        ) {
            Box(
                modifier = Modifier
                    .size(80.dp)
                    .clip(CircleShape)
                    .background(tierColor),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "$score",
                    fontSize = 32.sp,
                    fontWeight = FontWeight.Bold,
                    color = WarmWhite
                )
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Server-issued tier label
        Text(
            text = label,
            fontSize = 28.sp,
            fontWeight = FontWeight.Bold,
            color = DarkBlue,
            textAlign = TextAlign.Center
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = description,
            fontSize = 16.sp,
            color = DarkBlue.copy(alpha = 0.7f),
            textAlign = TextAlign.Center,
            lineHeight = 24.sp
        )

        Spacer(modifier = Modifier.height(24.dp))

        // Server-issued reasoning breakdown
        result.tierReasoning?.let { reasoning ->
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = WarmWhiteDark),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Info,
                            contentDescription = null,
                            tint = Teal,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Assessment Detail",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = DarkBlue
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    Text(
                        text = "Rule: ${reasoning.ruleMatched}",
                        fontSize = 13.sp,
                        color = Gray500
                    )

                    Spacer(modifier = Modifier.height(8.dp))

                    reasoning.scoreBreakdown.forEach { (questionId, value) ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 2.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text(
                                text = questionId,
                                fontSize = 13.sp,
                                fontWeight = FontWeight.Medium,
                                color = DarkBlue,
                                modifier = Modifier.width(40.dp)
                            )
                            Text(
                                text = "$value / 3",
                                fontSize = 13.sp,
                                color = Gray500
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Recommended resources
        if (resources.isNotEmpty()) {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(containerColor = WarmWhiteDark),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Column(modifier = Modifier.padding(20.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(
                            imageVector = Icons.Default.Info,
                            contentDescription = null,
                            tint = Teal,
                            modifier = Modifier.size(20.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = "Recommended Resources",
                            fontSize = 16.sp,
                            fontWeight = FontWeight.SemiBold,
                            color = DarkBlue
                        )
                    }

                    Spacer(modifier = Modifier.height(12.dp))

                    resources.forEach { resource ->
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Icon(
                                imageVector = Icons.Default.CheckCircle,
                                contentDescription = null,
                                tint = Teal,
                                modifier = Modifier.size(16.dp)
                            )
                            Spacer(modifier = Modifier.width(12.dp))
                            Text(
                                text = resource,
                                fontSize = 14.sp,
                                color = DarkBlue
                            )
                        }
                    }
                }
            }
        }

        Spacer(modifier = Modifier.height(24.dp))

        // Tier-specific action buttons
        when (tier) {
            "amber" -> {
                Button(
                    onClick = onAmberEscalation,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = Teal,
                        contentColor = WarmWhite
                    )
                ) {
                    Icon(
                        imageVector = Icons.Default.Chat,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Talk to Someone",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
            "red" -> {
                Button(
                    onClick = onRedEscalation,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(52.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = TierRed,
                        contentColor = WarmWhite
                    )
                ) {
                    Icon(
                        imageVector = Icons.Default.Warning,
                        contentDescription = null,
                        modifier = Modifier.size(20.dp)
                    )
                    Spacer(modifier = Modifier.width(8.dp))
                    Text(
                        text = "Get Immediate Help",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
            else -> {
                // Green tier — keep existing buttons
                Button(
                    onClick = onResources,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(48.dp)
                        .clip(RoundedCornerShape(12.dp)),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = DarkBlue,
                        contentColor = WarmWhite
                    )
                ) {
                    Text(
                        text = "View Resources",
                        fontSize = 16.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        }

        Spacer(modifier = Modifier.height(12.dp))

        Button(
            onClick = onDone,
            modifier = Modifier
                .fillMaxWidth()
                .height(48.dp)
                .clip(RoundedCornerShape(12.dp)),
            colors = ButtonDefaults.buttonColors(
                containerColor = Teal,
                contentColor = WarmWhite
            )
        ) {
            Text(
                text = "Done",
                fontSize = 16.sp,
                fontWeight = FontWeight.SemiBold
            )
        }
    }
}
