package com.campuswellness.di

import com.campuswellness.data.remote.ApiClient
import com.campuswellness.data.remote.AuthApi
import com.campuswellness.data.remote.ChatApi
import com.campuswellness.data.remote.CheckInApi
import com.campuswellness.data.remote.ResourceApi
import com.campuswellness.data.remote.TriageApi
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object AppModule {

    @Provides
    @Singleton
    fun provideApiClient(
        tokenManager: com.campuswellness.data.local.TokenManager
    ): ApiClient {
        return ApiClient(tokenManager)
    }

    @Provides
    @Singleton
    fun provideAuthApi(apiClient: ApiClient): AuthApi {
        return apiClient.authApi
    }

    @Provides
    @Singleton
    fun provideCheckInApi(apiClient: ApiClient): CheckInApi {
        return apiClient.checkInApi
    }

    @Provides
    @Singleton
    fun provideTriageApi(apiClient: ApiClient): TriageApi {
        return apiClient.triageApi
    }

    @Provides
    @Singleton
    fun provideChatApi(apiClient: ApiClient): ChatApi {
        return apiClient.chatApi
    }

    @Provides
    @Singleton
    fun provideResourceApi(apiClient: ApiClient): ResourceApi {
        return apiClient.resourceApi
    }
}
