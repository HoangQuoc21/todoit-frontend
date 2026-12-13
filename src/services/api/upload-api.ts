import { FIELD_NAMES } from "@/constants"

import { apiClient, unwrapResponse } from "./api-client"
import type { ApiEnvelope } from "./api.types"

export const uploadApi = {
  async uploadImage(file: File) {
    const data = new FormData()
    data.append(FIELD_NAMES.IMAGE, file)

    const response = await apiClient.apisauce.post<ApiEnvelope<string>>(
      "/upload/image",
      data,
      {
        headers: {
          // Clear Apisauce's JSON default so the browser sets the boundary.
          "Content-Type": null,
        },
      }
    )
    return unwrapResponse(response)
  },
}
