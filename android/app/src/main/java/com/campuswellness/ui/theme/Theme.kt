package com.campuswellness.ui.theme

import android.app.Activity
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.SideEffect
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.platform.LocalView
import androidx.core.view.WindowCompat

private val LightColorScheme = lightColorScheme(
    primary = Teal,
    onPrimary = WarmWhite,
    primaryContainer = TealLight,
    onPrimaryContainer = DarkBlue,
    secondary = DarkBlue,
    onSecondary = WarmWhite,
    secondaryContainer = DarkBlueLight,
    onSecondaryContainer = WarmWhite,
    tertiary = TealDark,
    onTertiary = WarmWhite,
    background = WarmWhite,
    onBackground = DarkBlue,
    surface = WarmWhite,
    onSurface = DarkBlue,
    surfaceVariant = WarmWhiteDark,
    onSurfaceVariant = DarkBlueLight,
    error = TierRed,
    onError = WarmWhite
)

@Composable
fun CampusWellnessTheme(content: @Composable () -> Unit) {
    val colorScheme = LightColorScheme
    val view = LocalView.current

    if (!view.isInEditMode) {
        SideEffect {
            val window = (view.context as Activity).window
            window.statusBarColor = colorScheme.primary.toArgb()
            WindowCompat.getInsetsController(window, view).isAppearanceLightStatusBars = false
        }
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
