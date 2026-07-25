package com.campuswellness.ui.chat

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.HourglassEmpty
import androidx.compose.material.icons.filled.Stop
import androidx.compose.material.icons.filled.Warning
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.campuswellness.data.model.ChatMessage
import com.campuswellness.ui.theme.DarkBlue
import com.campuswellness.ui.theme.Gray200
import com.campuswellness.ui.theme.Gray500
import com.campuswellness.ui.theme.Teal
import com.campuswellness.ui.theme.TealDark
import com.campuswellness.ui.theme.WarmWhite
import com.campuswellness.ui.theme.WarmWhiteDark

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun ChatScreen(
    sessionId: String,
    onBack: () -> Unit,
    viewModel: ChatViewModel
) {
    val messages by viewModel.messages.collectAsState()
    val isConnected by viewModel.isConnected.collectAsState()
    val isOtherTyping by viewModel.isOtherTyping.collectAsState()
    val flagWarning by viewModel.flagWarning.collectAsState()
    val activeSession by viewModel.activeSession.collectAsState()

    var messageInput by remember { mutableStateOf("") }
    var showEndDialog by remember { mutableStateOf(false) }
    var showFlagDialog by remember { mutableStateOf(false) }
    var showFeedbackDialog by remember { mutableStateOf(false) }
    var sessionEnded by remember { mutableStateOf(false) }

    val listState = rememberLazyListState()

    LaunchedEffect(sessionId) {
        viewModel.ensureConnected()
        viewModel.loadMessages(sessionId)
    }

    LaunchedEffect(messages.size) {
        if (messages.isNotEmpty()) {
            listState.animateScrollToItem(messages.lastIndex)
        }
    }

    // Scroll to bottom when typing indicator changes
    LaunchedEffect(isOtherTyping) {
        if (isOtherTyping) {
            listState.animateScrollToItem(messages.lastIndex)
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Column {
                        Text(
                            text = "Peer Chat",
                            fontWeight = FontWeight.Bold,
                            color = WarmWhite
                        )
                        if (!isConnected) {
                            Text(
                                text = "Connecting...",
                                fontSize = 11.sp,
                                color = WarmWhite.copy(alpha = 0.7f)
                            )
                        }
                    }
                },
                navigationIcon = {
                    IconButton(onClick = onBack) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowBack,
                            contentDescription = "Back",
                            tint = WarmWhite
                        )
                    }
                },
                actions = {
                    IconButton(onClick = { showEndDialog = true }) {
                        Icon(
                            imageVector = Icons.Default.Stop,
                            contentDescription = "End Session",
                            tint = WarmWhite
                        )
                    }
                    IconButton(onClick = { showFlagDialog = true }) {
                        Icon(
                            imageVector = Icons.Default.Flag,
                            contentDescription = "Flag for escalation",
                            tint = WarmWhite.copy(alpha = 0.8f)
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = Teal
                )
            )
        },
        containerColor = WarmWhite
    ) { paddingValues ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(paddingValues)
                .imePadding()
        ) {
            // Flag warning banner
            AnimatedVisibility(
                visible = flagWarning != null,
                enter = fadeIn(),
                exit = fadeOut()
            ) {
                Surface(
                    color = Color(0xFFFFF3E0),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        modifier = Modifier.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Icon(
                            imageVector = Icons.Default.Warning,
                            contentDescription = null,
                            tint = Color(0xFFE65100),
                            modifier = Modifier.size(18.dp)
                        )
                        Spacer(modifier = Modifier.width(8.dp))
                        Text(
                            text = flagWarning ?: "",
                            fontSize = 13.sp,
                            color = Color(0xFFBF360C),
                            modifier = Modifier.weight(1f)
                        )
                        TextButton(onClick = { viewModel.dismissFlagWarning() }) {
                            Text("Dismiss", fontSize = 12.sp)
                        }
                    }
                }
            }

            // Messages
            LazyColumn(
                state = listState,
                modifier = Modifier
                    .weight(1f)
                    .fillMaxWidth()
                    .padding(horizontal = 12.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
                contentPadding = androidx.compose.foundation.layout.PaddingValues(vertical = 12.dp)
            ) {
                items(messages) { message ->
                    MessageBubble(
                        message = message,
                        isOwn = message.senderAnonymousId != "peer"
                    )
                }

                if (isOtherTyping) {
                    item {
                        TypingIndicator()
                    }
                }
            }

            // Input bar
            if (!sessionEnded) {
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .background(WarmWhite)
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                        .navigationBarsPadding(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    OutlinedTextField(
                        value = messageInput,
                        onValueChange = {
                            messageInput = it
                            viewModel.sendTyping(sessionId)
                        },
                        modifier = Modifier.weight(1f),
                        placeholder = { Text("Type a message...", color = Gray500) },
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = Teal,
                            unfocusedBorderColor = Gray200,
                            cursorColor = Teal
                        ),
                        maxLines = 3
                    )

                    Spacer(modifier = Modifier.width(8.dp))

                    IconButton(
                        onClick = {
                            if (messageInput.isNotBlank()) {
                                viewModel.sendMessage(sessionId, messageInput.trim())
                                messageInput = ""
                            }
                        },
                        enabled = messageInput.isNotBlank() && isConnected
                    ) {
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.Send,
                            contentDescription = "Send",
                            tint = if (messageInput.isNotBlank() && isConnected) Teal else Gray500
                        )
                    }
                }
            }
        }
    }

    // End session dialog
    if (showEndDialog) {
        AlertDialog(
            onDismissRequest = { showEndDialog = false },
            title = { Text("End Session?", fontWeight = FontWeight.Bold, color = DarkBlue) },
            text = { Text("Are you sure you want to end this chat session?", color = Gray500) },
            confirmButton = {
                TextButton(onClick = {
                    viewModel.endSession(sessionId)
                    showEndDialog = false
                    sessionEnded = true
                    showFeedbackDialog = true
                }) {
                    Text("End", color = Teal)
                }
            },
            dismissButton = {
                TextButton(onClick = { showEndDialog = false }) {
                    Text("Cancel", color = Gray500)
                }
            }
        )
    }

    // Flag session dialog
    if (showFlagDialog) {
        AlertDialog(
            onDismissRequest = { showFlagDialog = false },
            title = { Text("Flag for Review?", fontWeight = FontWeight.Bold, color = DarkBlue) },
            text = { Text("This will escalate the session for moderator review. Use this if there are safety concerns.", color = Gray500) },
            confirmButton = {
                TextButton(onClick = {
                    viewModel.flagSession(sessionId)
                    showFlagDialog = false
                }) {
                    Text("Flag", color = Color(0xFFE65100))
                }
            },
            dismissButton = {
                TextButton(onClick = { showFlagDialog = false }) {
                    Text("Cancel", color = Gray500)
                }
            }
        )
    }

    // Feedback dialog
    if (showFeedbackDialog) {
        FeedbackDialog(
            sessionId = sessionId,
            viewModel = viewModel,
            onDismiss = {
                showFeedbackDialog = false
                onBack()
            }
        )
    }
}

@Composable
private fun MessageBubble(
    message: ChatMessage,
    isOwn: Boolean
) {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = if (isOwn) Arrangement.End else Arrangement.Start
    ) {
        Surface(
            shape = RoundedCornerShape(
                topStart = 16.dp,
                topEnd = 16.dp,
                bottomStart = if (isOwn) 16.dp else 4.dp,
                bottomEnd = if (isOwn) 4.dp else 16.dp
            ),
            color = if (isOwn) Teal else WarmWhiteDark,
            modifier = Modifier.widthIn(max = 280.dp)
        ) {
            Column(modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)) {
                Text(
                    text = message.content,
                    color = if (isOwn) WarmWhite else DarkBlue,
                    fontSize = 15.sp,
                    lineHeight = 21.sp
                )
                if (message.flagged) {
                    Text(
                        text = "Flagged",
                        fontSize = 10.sp,
                        color = Color(0xFFE65100),
                        modifier = Modifier.padding(top = 4.dp)
                    )
                }
            }
        }
    }
}

@Composable
private fun TypingIndicator() {
    Row(
        modifier = Modifier.fillMaxWidth(),
        horizontalArrangement = Arrangement.Start
    ) {
        Surface(
            shape = RoundedCornerShape(16.dp, 16.dp, 16.dp, 4.dp),
            color = WarmWhiteDark,
            modifier = Modifier.widthIn(max = 80.dp)
        ) {
            Row(
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Box(
                    modifier = Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(Gray500)
                )
                Box(
                    modifier = Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(Gray500)
                )
                Box(
                    modifier = Modifier
                        .size(7.dp)
                        .clip(CircleShape)
                        .background(Gray500)
                )
            }
        }
    }
}

@Composable
private fun FeedbackDialog(
    sessionId: String,
    viewModel: ChatViewModel,
    onDismiss: () -> Unit
) {
    var rating by remember { mutableStateOf(0) }
    var wasHelpful by remember { mutableStateOf<Boolean?>(null) }

    AlertDialog(
        onDismissRequest = onDismiss,
        title = {
            Text(
                "How was your session?",
                fontWeight = FontWeight.Bold,
                color = DarkBlue
            )
        },
        text = {
            Column {
                Text(
                    "Rate your experience:",
                    fontSize = 14.sp,
                    color = Gray500
                )
                Spacer(modifier = Modifier.height(12.dp))
                Row(
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    for (i in 1..5) {
                        Surface(
                            shape = CircleShape,
                            color = if (i <= rating) Teal else Gray200,
                            modifier = Modifier
                                .size(40.dp)
                                .padding(0.dp)
                                .let { mod ->
                                    mod
                                }
                        ) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .padding(0.dp)
                                    .background(
                                        if (i <= rating) Teal else Gray200,
                                        CircleShape
                                    )
                            ) {
                                Text(
                                    text = "$i",
                                    color = if (i <= rating) WarmWhite else Gray500,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 16.sp
                                )
                            }
                        }
                    }
                }

                Spacer(modifier = Modifier.height(16.dp))

                Text(
                    "Was this helpful?",
                    fontSize = 14.sp,
                    color = Gray500
                )
                Spacer(modifier = Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    listOf(true, false).forEach { helpful ->
                        Surface(
                            shape = RoundedCornerShape(8.dp),
                            color = if (wasHelpful == helpful) Teal else Gray200,
                            modifier = Modifier
                                .clip(RoundedCornerShape(8.dp))
                        ) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .background(
                                        if (wasHelpful == helpful) Teal else Gray200,
                                        RoundedCornerShape(8.dp)
                                    )
                                    .padding(horizontal = 20.dp, vertical = 10.dp)
                            ) {
                                Text(
                                    text = if (helpful) "Yes" else "No",
                                    color = if (wasHelpful == helpful) WarmWhite else Gray500,
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                    }
                }
            }
        },
        confirmButton = {
            TextButton(
                onClick = {
                    if (rating > 0) {
                        viewModel.submitFeedback(
                            sessionId,
                            rating,
                            wasHelpful ?: true
                        )
                    }
                    onDismiss()
                }
            ) {
                Text("Submit", color = Teal)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Skip", color = Gray500)
            }
        }
    )
}
