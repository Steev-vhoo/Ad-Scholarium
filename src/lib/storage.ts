const keys = !!(process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY)

/** Photos and public downloads: Vercel Blob when connected, otherwise an S3 bucket, otherwise the local disk. */
export const blobToken = process.env.BLOB_READ_WRITE_TOKEN
export const publicBucket = !blobToken && keys ? process.env.S3_BUCKET_PUBLIC : undefined

/** Contributors' files. These never go to Vercel Blob: its adapter only makes files public. */
export const privateBucket = keys ? process.env.S3_BUCKET_PRIVATE : undefined

/** Vercel keeps nothing on disk, so without a private bucket the form asks for pasted text only. */
export const canUploadWork = !!privateBucket || !process.env.VERCEL
