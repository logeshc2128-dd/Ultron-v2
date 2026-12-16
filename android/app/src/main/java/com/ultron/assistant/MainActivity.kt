package com.ultron.assistant

import android.Manifest
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.speech.RecognizerIntent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        setContent {
            MaterialTheme {
                UltronScreen()
            }
        }
    }
}

@Composable
fun UltronScreen() {
    val context = LocalContext.current
    var question by remember { mutableStateOf("") }
    var voiceStatus by remember { mutableStateOf("Tap the microphone and speak.") }
    val messages = remember {
        mutableStateListOf(
            "ULTRON: Hello! I am your personal AI assistant."
        )
    }

    val speechLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val spokenText = result.data
                ?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                ?.firstOrNull()

            if (!spokenText.isNullOrBlank()) {
                question = spokenText
                voiceStatus = "Voice captured. Press SEND when ready."
            } else {
                voiceStatus = "I didn't catch that. Please try again."
            }
        } else {
            voiceStatus = "Voice input cancelled."
        }
    }

    val startSpeech: () -> Unit = {
        val speechIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(
                RecognizerIntent.EXTRA_LANGUAGE_MODEL,
                RecognizerIntent.LANGUAGE_MODEL_FREE_FORM
            )
            putExtra(RecognizerIntent.EXTRA_PROMPT, "Speak to ULTRON")
            putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)
        }

        try {
            speechLauncher.launch(speechIntent)
            voiceStatus = "Listening..."
        } catch (error: Exception) {
            voiceStatus = "Speech recognition is unavailable on this device."
        }
    }

    val permissionLauncher = rememberLauncherForActivityResult(
        contract = ActivityResultContracts.RequestPermission()
    ) { granted ->
        if (granted) {
            startSpeech()
        } else {
            voiceStatus = "Microphone permission is required for voice input."
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(20.dp)
    ) {
        Text(
            text = "ULTRON",
            style = MaterialTheme.typography.headlineLarge
        )

        Text(
            text = "Your Personal AI Assistant",
            style = MaterialTheme.typography.bodyMedium
        )

        Spacer(modifier = Modifier.height(24.dp))

        Column(
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
        ) {
            messages.forEach { message ->
                Text(
                    text = message,
                    modifier = Modifier.padding(vertical = 10.dp),
                    style = MaterialTheme.typography.bodyLarge
                )
            }
        }

        OutlinedTextField(
            value = question,
            onValueChange = { question = it },
            modifier = Modifier.fillMaxWidth(),
            placeholder = {
                Text("Ask ULTRON anything...")
            }
        )

        Spacer(modifier = Modifier.height(8.dp))

        Text(
            text = voiceStatus,
            style = MaterialTheme.typography.bodySmall
        )

        Spacer(modifier = Modifier.height(8.dp))

        Button(
            onClick = {
                if (context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) ==
                    PackageManager.PERMISSION_GRANTED
                ) {
                    startSpeech()
                } else {
                    permissionLauncher.launch(Manifest.permission.RECORD_AUDIO)
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("🎙 SPEAK")
        }

        Spacer(modifier = Modifier.height(8.dp))

        Button(
            onClick = {
                if (question.isNotBlank()) {
                    messages.add("YOU: $question")
                    messages.add(
                        "ULTRON: AI connection will be added in the next phase."
                    )
                    question = ""
                    voiceStatus = "Ready."
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("SEND")
        }
    }
}
