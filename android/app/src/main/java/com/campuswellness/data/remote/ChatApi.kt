package com.campuswellness.data.remote

import com.campuswellness.data.model.ChatMessage
import com.campuswellness.data.model.ChatSession
import com.campuswellness.data.model.SessionFeedback
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST
import retrofit2.http.Path

interface ChatApi {
    @POST("chat/request")
    suspend fun requestSession(): Map<String, Any>

    @GET("chat/my-sessions")
    suspend fun getMySessions(): List<ChatSession>

    @GET("chat/messages/{sessionId}")
    suspend fun getMessages(@Path("sessionId") sessionId: String): List<ChatMessage>

    @POST("chat/end/{sessionId}")
    suspend fun endSession(@Path("sessionId") sessionId: String): Map<String, String>

    @POST("chat/feedback/{sessionId}")
    suspend fun submitFeedback(
        @Path("sessionId") sessionId: String,
        @Body feedback: SessionFeedback
    ): Map<String, String>

    @POST("chat/escalate/{sessionId}")
    suspend fun escalateSession(@Path("sessionId") sessionId: String): Map<String, String>
}
