package com.campuswellness.service

import android.util.Log
import com.campuswellness.data.local.TokenManager
import com.campuswellness.data.remote.ApiClient
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.tasks.await
import javax.inject.Inject
import javax.inject.Singleton

@Singleton
class FcmTokenRegistrar @Inject constructor(
    private val apiClient: ApiClient,
    private val tokenManager: TokenManager
) {
    suspend fun registerTokenIfNeeded() {
        try {
            val token = FirebaseMessaging.getInstance().token.await()
            registerToken(token)
        } catch (e: Exception) {
            Log.e("FCM", "Failed to get FCM token", e)
        }
    }

    suspend fun registerToken(token: String) {
        if (!tokenManager.isLoggedIn()) return
        try {
            apiClient.authApi.registerFcmToken(mapOf("token" to token))
            Log.d("FCM", "Token registered")
        } catch (e: Exception) {
            Log.e("FCM", "Failed to register token", e)
        }
    }
}
