package com.campuswellness

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.campuswellness.service.FcmTokenRegistrar
import com.campuswellness.ui.navigation.NavGraph
import com.campuswellness.ui.theme.CampusWellnessTheme
import dagger.hilt.android.AndroidEntryPoint
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import javax.inject.Inject

@AndroidEntryPoint
class MainActivity : ComponentActivity() {
    @Inject lateinit var fcmTokenRegistrar: FcmTokenRegistrar

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        // Register FCM token on startup
        CoroutineScope(Dispatchers.IO).launch {
            fcmTokenRegistrar.registerTokenIfNeeded()
        }

        setContent {
            CampusWellnessTheme {
                NavGraph()
            }
        }
    }
}
