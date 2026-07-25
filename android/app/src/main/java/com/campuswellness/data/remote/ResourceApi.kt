package com.campuswellness.data.remote

import com.campuswellness.data.model.SelfHelpResource
import retrofit2.http.GET
import retrofit2.http.Path
import retrofit2.http.Query

interface ResourceApi {
    @GET("resources")
    suspend fun getResources(
        @Query("tags") tags: String? = null,
        @Query("contentType") contentType: String? = null,
        @Query("examMode") examMode: Boolean? = null
    ): List<SelfHelpResource>

    @GET("resources/{id}")
    suspend fun getResourceById(@Path("id") id: String): SelfHelpResource

    @GET("resources/tag/{tag}")
    suspend fun getResourcesByTag(@Path("tag") tag: String): List<SelfHelpResource>
}
