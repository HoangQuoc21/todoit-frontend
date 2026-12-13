import { useMutation } from "@tanstack/react-query"
import { useEffect, useState, type ChangeEvent } from "react"

import { uploadApi } from "@/services/api"
import { translate } from "@/services/i18n"

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const IMAGE_TYPES = ["image/jpeg", "image/png"]
export const IMAGE_ATTACHMENT_ACCEPT = IMAGE_TYPES.join(",")

type PendingImage = {
  file: File
  previewUrl: string
}

export function useImageAttachment(initialUrl: string | null) {
  const [imageUrl, setImageUrl] = useState(initialUrl)
  const [pendingImage, setPendingImage] = useState<PendingImage | null>(null)
  const [imageError, setImageError] = useState("")
  const upload = useMutation({ mutationFn: uploadApi.uploadImage })

  useEffect(() => {
    return () => {
      if (pendingImage) URL.revokeObjectURL(pendingImage.previewUrl)
    }
  }, [pendingImage])

  function selectImage(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ""
    if (!file) return

    if (!IMAGE_TYPES.includes(file.type) || file.size > MAX_IMAGE_SIZE) {
      setImageError(translate("fields.imageInvalid"))
      return
    }

    setImageError("")
    setPendingImage({ file, previewUrl: URL.createObjectURL(file) })
  }

  function removeImage() {
    setPendingImage(null)
    setImageUrl(null)
    setImageError("")
  }

  async function uploadSelectedImage() {
    if (!pendingImage) return imageUrl ?? undefined

    const url = await upload.mutateAsync(pendingImage.file)
    setImageUrl(url)
    setPendingImage(null)
    return url
  }

  return {
    previewUrl: pendingImage?.previewUrl ?? imageUrl,
    imageError,
    isUploading: upload.isPending,
    selectImage,
    removeImage,
    uploadSelectedImage,
  }
}
