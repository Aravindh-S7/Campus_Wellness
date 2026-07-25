package com.campuswellness.ui.checkin

import androidx.compose.foundation.background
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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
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

// Sample history data (matches backend tier values)
private val sampleHistory = listOf(
    CheckInResult(id = "1", totalScore = 3, tier = "green", createdAt = "2025-01-15"),
    CheckInResult(id = "2", totalScore = 6, tier = "amber", createdAt = "2025-01-12"),
    CheckInResult(id = "3", totalScore = 10, tier = "red", createdAt = "2025-01-10")
)

@Composable
fun CheckInHistoryScreen(
    onBack: () -> Unit
) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmWhite)
    ) {
        // Header
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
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
                text = "Check-In History",
                fontSize = 20.sp,
                fontWeight = FontWeight.Bold,
                color = DarkBlue
            )
        }

        if (sampleHistory.isEmpty()) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(
                        imageVector = Icons.Default.CheckCircle,
                        contentDescription = null,
                        tint = Gray500,
                        modifier = Modifier.size(48.dp)
                    )
                    Spacer(modifier = Modifier.height(16.dp))
                    Text(
                        text = "No check-ins yet",
                        fontSize = 18.sp,
                        color = Gray500
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    Text(
                        text = "Complete your first check-in to see history",
                        fontSize = 14.sp,
                        color = Gray500
                    )
                }
            }
        } else {
            LazyColumn(
                modifier = Modifier.padding(horizontal = 24.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp)
            ) {
                items(sampleHistory) { checkIn ->
                    HistoryCard(checkIn)
                }
            }
        }
    }
}

@Composable
private fun HistoryCard(checkIn: CheckInResult) {
    val tierColor = when (checkIn.tier) {
        "green" -> TierGreen
        "amber" -> TierYellow
        "red" -> TierRed
        else -> Teal
    }

    val tierLabel = when (checkIn.tier) {
        "green" -> "Green — Feeling Good"
        "amber" -> "Amber — Some Concern"
        "red" -> "Red — Needs Attention"
        else -> checkIn.tier
    }

    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = WarmWhiteDark),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(
                modifier = Modifier
                    .size(48.dp)
                    .clip(CircleShape)
                    .background(tierColor.copy(alpha = 0.2f)),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    text = "${checkIn.totalScore}",
                    fontSize = 18.sp,
                    fontWeight = FontWeight.Bold,
                    color = tierColor
                )
            }

            Spacer(modifier = Modifier.width(16.dp))

            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = tierLabel,
                    fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold,
                    color = DarkBlue
                )
                Text(
                    text = checkIn.createdAt,
                    fontSize = 12.sp,
                    color = Gray500
                )
            }
        }
    }
}
