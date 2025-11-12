package usa.allies.be.server.domain.todo

import org.slf4j.LoggerFactory
import org.springframework.stereotype.Service
import usa.allies.be.server.domain.todo.dto.PushNotificationRequest
import java.net.HttpURLConnection
import java.net.URL

@Service
class PushNotificationService {
    private val logger = LoggerFactory.getLogger(javaClass)
    private val expoPushUrl = "https://exp.host/--/api/v2/push/send"

    fun sendPushNotification(request: PushNotificationRequest) {
        try {
            val url = URL(expoPushUrl)
            val connection = url.openConnection() as HttpURLConnection
            connection.requestMethod = "POST"
            connection.setRequestProperty("Content-Type", "application/json")
            connection.setRequestProperty("Accept", "application/json")
            connection.doOutput = true

            val payload = """
                {
                    "to": "${request.token}",
                    "title": "${request.title}",
                    "body": "${request.body}",
                    "data": ${request.data.entries.joinToString(", ", "{", "}") { """"${it.key}": "${it.value}"""" }},
                    "sound": "default",
                    "priority": "high"
                }
            """.trimIndent()

            connection.outputStream.use { os ->
                os.write(payload.toByteArray())
            }

            val responseCode = connection.responseCode
            if (responseCode == HttpURLConnection.HTTP_OK) {
                logger.info("Push notification sent successfully to ${request.token}")
            } else {
                logger.warn("Failed to send push notification. Response code: $responseCode")
            }
        } catch (e: Exception) {
            logger.error("Error sending push notification", e)
        }
    }

    fun sendTodoCreatedNotification(token: String, todoContent: String) {
        sendPushNotification(
            PushNotificationRequest(
                token = token,
                title = "할 일 추가됨",
                body = todoContent,
                data = mapOf("type" to "todo_created")
            )
        )
    }

    fun sendTodoCompletedNotification(token: String, todoContent: String) {
        sendPushNotification(
            PushNotificationRequest(
                token = token,
                title = "할 일 완료! 🎉",
                body = todoContent,
                data = mapOf("type" to "todo_completed")
            )
        )
    }
}
