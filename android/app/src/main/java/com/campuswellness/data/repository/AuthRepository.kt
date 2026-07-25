package com.campuswellness.data.repository

import com.campuswellness.data.local.TokenManager
import com.campuswellness.data.model.AnonymousProfile
import com.campuswellness.data.remote.AuthApi
import com.campuswellness.data.remote.SendOtpRequest
import com.campuswellness.data.remote.UpdateProfileRequest
import com.campuswellness.data.remote.VerifyOtpRequest
import javax.inject.Inject
import javax.inject.Singleton

sealed class AuthResult {
    data object Idle : AuthResult()
    data object Loading : AuthResult()
    data class OtpSent(val message: String) : AuthResult()
    data class Verified(val token: String, val anonymousId: String, val displayName: String) : AuthResult()
    data class Error(val message: String) : AuthResult()
}

@Singleton
class AuthRepository @Inject constructor(
    private val authApi: AuthApi,
    private val tokenManager: TokenManager
) {
    suspend fun requestVerification(email: String): AuthResult {
        return try {
            val response = authApi.requestVerification(SendOtpRequest(email = email))
            AuthResult.OtpSent(response.message)
        } catch (e: Exception) {
            AuthResult.Error(e.message ?: "Failed to send OTP")
        }
    }

    suspend fun verifyOtp(email: String, otp: String): AuthResult {
        return try {
            val response = authApi.verifyOtp(VerifyOtpRequest(email = email, otp = otp))
            tokenManager.saveToken(response.token)
            tokenManager.saveAnonymousId(response.anonymousId)
            AuthResult.Verified(response.token, response.anonymousId, response.displayName)
        } catch (e: Exception) {
            AuthResult.Error(e.message ?: "Failed to verify OTP")
        }
    }

    suspend fun getProfile(): AnonymousProfile? {
        return try {
            authApi.getProfile()
        } catch (e: Exception) {
            null
        }
    }

    suspend fun updateProfile(
        genderPreference: String? = null,
        yearOfStudy: String? = null,
        department: String? = null,
        hostelStatus: String? = null
    ): AnonymousProfile? {
        return try {
            authApi.updateProfile(
                UpdateProfileRequest(
                    gender_preference = genderPreference,
                    year_of_study = yearOfStudy,
                    department = department,
                    hostel_status = hostelStatus
                )
            )
        } catch (e: Exception) {
            null
        }
    }

    suspend fun logout(): Result<Unit> {
        return try {
            tokenManager.clearAll()
            Result.success(Unit)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun isLoggedIn(): Boolean = tokenManager.isLoggedIn()
    fun getAnonymousId(): String? = tokenManager.getAnonymousId()
}
