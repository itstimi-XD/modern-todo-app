package usa.allies.be.server.domain.todo

import org.springframework.http.ResponseEntity
import org.springframework.web.bind.annotation.*
import usa.allies.be.server.domain.todo.dto.PushNotificationRequest

@RestController
@RequestMapping("/api/push")
class PushNotificationController(
    private val pushNotificationService: PushNotificationService
) {
    @PostMapping("/send")
    fun sendPushNotification(@RequestBody request: PushNotificationRequest): ResponseEntity<Map<String, String>> {
        pushNotificationService.sendPushNotification(request)
        return ResponseEntity.ok(mapOf("status" to "sent"))
    }
}
