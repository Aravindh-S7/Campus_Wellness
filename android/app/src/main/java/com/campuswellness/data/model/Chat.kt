package com.campuswellness.data.model

import com.google.gson.annotations.SerializedName

data class ChatSession(
    val id: String,
    @SerializedName("student_anonymous_id") val studentAnonymousId: String,
    @SerializedName("listener_anonymous_id") val listenerAnonymousId: String?,
    val status: String,
    @SerializedName("started_at") val startedAt: String,
    @SerializedName("ended_at") val endedAt: String?
)

data class ChatMessage(
    val id: String,
    @SerializedName("session_id") val sessionId: String,
    @SerializedName("sender_anonymous_id") val senderAnonymousId: String,
    val content: String,
    val flagged: Boolean,
    @SerializedName("flag_reasons") val flagReasons: Any?,
    @SerializedName("created_at") val createdAt: String
)

data class SessionFeedback(
    val rating: Int?,
    @SerializedName("was_helpful") val wasHelpful: Boolean?
)
