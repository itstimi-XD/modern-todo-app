package usa.allies.be.server.domain.todo.dto

import jakarta.validation.constraints.NotBlank
import jakarta.validation.constraints.Size

data class TodoRequest(
    @field:NotBlank(message = "할 일 내용은 필수입니다")
    @field:Size(max = 500, message = "할 일 내용은 500자 이하로 입력해주세요")
    val content: String
)

data class TodoUpdateRequest(
    @field:Size(max = 500, message = "할 일 내용은 500자 이하로 입력해주세요")
    val content: String? = null,
    val completed: Boolean? = null
)
