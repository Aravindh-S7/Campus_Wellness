package com.campuswellness.data.remote

import com.campuswellness.data.model.CheckInResult
import com.campuswellness.data.model.CheckInSubmission
import com.campuswellness.data.model.Question
import retrofit2.http.Body
import retrofit2.http.GET
import retrofit2.http.POST

interface CheckInApi {
    @GET("checkin/questions")
    suspend fun getQuestions(): List<Question>

    @POST("checkin/")
    suspend fun submitCheckIn(@Body submission: CheckInSubmission): CheckInResult

    @GET("checkin/history")
    suspend fun getHistory(): List<CheckInResult>
}
