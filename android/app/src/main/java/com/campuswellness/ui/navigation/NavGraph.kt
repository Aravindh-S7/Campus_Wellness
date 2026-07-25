package com.campuswellness.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.hilt.navigation.compose.hiltViewModel
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.campuswellness.ui.auth.EnterEmailScreen
import com.campuswellness.ui.auth.OtpScreen
import com.campuswellness.ui.auth.ProfileSetupScreen
import com.campuswellness.ui.checkin.CheckInHistoryScreen
import com.campuswellness.ui.checkin.CheckInResultScreen
import com.campuswellness.ui.checkin.CheckInViewModel
import com.campuswellness.ui.chat.ChatListScreen
import com.campuswellness.ui.chat.ChatScreen
import com.campuswellness.ui.crisis.AmberEscalationScreen
import com.campuswellness.ui.crisis.RedEscalationScreen
import com.campuswellness.ui.home.DashboardScreen
import com.campuswellness.ui.profile.ProfileScreen
import com.campuswellness.ui.resources.ResourcesScreen

object Routes {
    const val ENTER_EMAIL = "enter_email"
    const val OTP = "otp/{email}"
    const val PROFILE_SETUP = "profile_setup"
    const val DASHBOARD = "dashboard"
    const val CHECK_IN = "check_in"
    const val CHECK_IN_RESULT = "check_in_result"
    const val CHECK_IN_HISTORY = "check_in_history"
    const val PROFILE = "profile"
    const val RESOURCES = "resources"
    const val CHAT_LIST = "chat_list"
    const val CHAT = "chat/{sessionId}"
    const val CRISIS = "crisis"
    const val AMBER_ESCALATION = "amber_escalation"
    const val RED_ESCALATION = "red_escalation"

    fun otp(email: String) = "otp/$email"
    fun chat(sessionId: String) = "chat/$sessionId"
}

data class BottomNavItem(val route: String, val label: String)

val bottomNavItems = listOf(
    BottomNavItem(Routes.DASHBOARD, "Home"),
    BottomNavItem(Routes.CHAT_LIST, "Chat"),
    BottomNavItem(Routes.PROFILE, "Profile")
)

@Composable
fun NavGraph() {
    val navController = rememberNavController()
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val showBottomBar = currentRoute in listOf(
        Routes.DASHBOARD,
        Routes.CHAT_LIST,
        Routes.PROFILE,
        Routes.RESOURCES,
        Routes.CHECK_IN_HISTORY
    )

    Scaffold(
        bottomBar = {
            if (showBottomBar) {
                NavigationBar {
                    bottomNavItems.forEach { item ->
                        val icon = when (item.route) {
                            Routes.DASHBOARD -> Icons.Default.Home
                            Routes.CHAT_LIST -> Icons.Default.Chat
                            Routes.PROFILE -> Icons.Default.Person
                            else -> Icons.Default.Home
                        }
                        NavigationBarItem(
                            icon = { Icon(icon, contentDescription = item.label) },
                            label = { Text(item.label) },
                            selected = currentRoute == item.route,
                            onClick = {
                                navController.navigate(item.route) {
                                    popUpTo(navController.graph.findStartDestination().id) {
                                        saveState = true
                                    }
                                    launchSingleTop = true
                                    restoreState = true
                                }
                            }
                        )
                    }
                }
            }
        }
    ) { innerPadding ->
        NavHost(
            navController = navController,
            startDestination = Routes.ENTER_EMAIL,
            modifier = Modifier.padding(innerPadding)
        ) {
            composable(Routes.ENTER_EMAIL) {
                EnterEmailScreen(
                    onOtpSent = { email ->
                        navController.navigate(Routes.otp(email))
                    }
                )
            }

            composable(Routes.OTP) { backStackEntry ->
                val email = backStackEntry.arguments?.getString("email") ?: ""
                OtpScreen(
                    email = email,
                    onVerified = {
                        navController.navigate(Routes.PROFILE_SETUP) {
                            popUpTo(Routes.ENTER_EMAIL) { inclusive = true }
                        }
                    }
                )
            }

            composable(Routes.PROFILE_SETUP) {
                ProfileSetupScreen(
                    onComplete = {
                        navController.navigate(Routes.DASHBOARD) {
                            popUpTo(Routes.ENTER_EMAIL) { inclusive = true }
                        }
                    }
                )
            }

            composable(Routes.DASHBOARD) {
                DashboardScreen(
                    onStartCheckIn = { navController.navigate(Routes.CHECK_IN) },
                    onViewHistory = { navController.navigate(Routes.CHECK_IN_HISTORY) },
                    onViewResources = { navController.navigate(Routes.RESOURCES) },
                    onCrisis = { navController.navigate(Routes.RED_ESCALATION) }
                )
            }

            composable(Routes.CHECK_IN) {
                val viewModel: CheckInViewModel = hiltViewModel()
                com.campuswellness.ui.checkin.CheckInScreen(
                    viewModel = viewModel,
                    onComplete = {
                        // Result is stored in CheckInResultHolder by the ViewModel
                        navController.navigate(Routes.CHECK_IN_RESULT) {
                            popUpTo(Routes.CHECK_IN) { inclusive = true }
                        }
                    },
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.CHECK_IN_RESULT) {
                // Reads server-issued result from CheckInResultHolder
                CheckInResultScreen(
                    onDone = {
                        navController.navigate(Routes.DASHBOARD) {
                            popUpTo(Routes.DASHBOARD) { inclusive = true }
                        }
                    },
                    onResources = { navController.navigate(Routes.RESOURCES) },
                    onAmberEscalation = { navController.navigate(Routes.AMBER_ESCALATION) },
                    onRedEscalation = { navController.navigate(Routes.RED_ESCALATION) }
                )
            }

            composable(Routes.CHECK_IN_HISTORY) {
                CheckInHistoryScreen(
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.PROFILE) {
                ProfileScreen(
                    onLogout = {
                        navController.navigate(Routes.ENTER_EMAIL) {
                            popUpTo(0) { inclusive = true }
                        }
                    }
                )
            }

            composable(Routes.RESOURCES) {
                ResourcesScreen(
                    onBack = { navController.popBackStack() }
                )
            }

            composable(Routes.CHAT_LIST) {
                val chatListViewModel: com.campuswellness.ui.chat.ChatViewModel = hiltViewModel()
                ChatListScreen(
                    onOpenChat = { sessionId -> navController.navigate(Routes.chat(sessionId)) },
                    viewModel = chatListViewModel
                )
            }

            composable(Routes.CHAT) { backStackEntry ->
                val sessionId = backStackEntry.arguments?.getString("sessionId") ?: ""
                val chatViewModel: com.campuswellness.ui.chat.ChatViewModel = hiltViewModel()
                ChatScreen(
                    sessionId = sessionId,
                    onBack = { navController.popBackStack() },
                    viewModel = chatViewModel
                )
            }

            composable(Routes.AMBER_ESCALATION) {
                AmberEscalationScreen(
                    onBack = { navController.popBackStack() },
                    onViewResources = { navController.navigate(Routes.RESOURCES) }
                )
            }

            composable(Routes.RED_ESCALATION) {
                RedEscalationScreen(
                    onBack = {
                        navController.navigate(Routes.DASHBOARD) {
                            popUpTo(0) { inclusive = true }
                        }
                    }
                )
            }

            composable(Routes.CRISIS) {
                RedEscalationScreen(
                    onBack = { navController.popBackStack() }
                )
            }
        }
    }
}
