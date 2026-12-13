
package com.ultron.assistant

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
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
    var question by remember { mutableStateOf("") }
    val messages = remember {
        mutableStateListOf(
            "ULTRON: Hello! I am your personal AI assistant."
        )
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

        Spacer(modifier = Modifier.height(10.dp))

        Button(
            onClick = {
                if (question.isNotBlank()) {
                    messages.add("YOU: $question")
                    messages.add(
                        "ULTRON: AI connection will be added in the next phase."
                    )
                    question = ""
                }
            },
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("SEND")
        }
    }
}
