package com.campuswellness.data.remote

import com.campuswellness.data.model.TierResult
import retrofit2.http.GET

interface TriageApi {
    @GET("triage/tier")
    suspend fun getCurrentTier(): TierResult
}
