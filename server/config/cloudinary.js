import { v2 as cloudinary } from 'cloudinary'

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

// Upload file to Cloudinary
export const uploadToCloudinary = async (file, folder = 'lms') => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: 'auto',
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })

    return {
      public_id: result.public_id,
      url: result.secure_url
    }
  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`)
  }
}

// Delete file from Cloudinary
export const deleteFromCloudinary = async (publicId) => {
  try {
    await cloudinary.uploader.destroy(publicId)
  } catch (error) {
    console.error('Cloudinary deletion failed:', error.message)
    // Don't throw error as this is not critical
  }
}

// Upload video to Cloudinary
export const uploadVideoToCloudinary = async (file, folder = 'lms/videos') => {
  try {
    const result = await cloudinary.uploader.upload(file.path, {
      folder,
      resource_type: 'video',
      chunk_size: 50000000, // 50MB chunks
      transformation: [
        { quality: 'auto' },
        { fetch_format: 'auto' }
      ]
    })

    return {
      public_id: result.public_id,
      url: result.secure_url,
      duration: result.duration,
      format: result.format
    }
  } catch (error) {
    throw new Error(`Cloudinary video upload failed: ${error.message}`)
  }
}

export default cloudinary
