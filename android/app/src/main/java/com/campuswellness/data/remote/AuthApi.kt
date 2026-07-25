package com.campuswellness.data.remote

import com.campuswellness.data.model.AnonymousProfile
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.PATCH
import retrofit2.http.POST

data class SendOtpRequest(val email: String)
data class SendOtpResponse(val message: String)

data class VerifyOtpRequest(val email: String, val otp: String)
data class VerifyOtpResponse(
    val token: String,
    val anonymousId: String,
    val displayName: String,
    val avatarUrl: String
)

data class UpdateProfileRequest(
    val gender_preference: String? = null,
    val year_of_study: String? = null,
    val department: String? = null,
    val hostel_status: String? = null
)

interface AuthApi {
    @POST("auth/request-verification")
    suspend fun requestVerification(@Body request: SendOtpRequest): SendOtpResponse

    @POST("auth/verify")
    suspend fun verifyOtp(@Body request: VerifyOtpRequest): VerifyOtpResponse

    @GET("auth/me")
    suspend fun getProfile(): AnonymousProfile

    @POST("auth/update-profile")
    suspend fun updateProfile(@Body request: UpdateProfileRequest): AnonymousProfile

    @POST("auth/fcm-token")
    suspend fun registerFcmToken(@Body request: Map<String, String>): Map<String, String>
}
