import { handlePrescriptionRequest } from '../netlify/lib/prescriptionUpload.js'

export async function GET(request: Request): Promise<Response> {
  return handlePrescriptionRequest(request)
}

export async function POST(request: Request): Promise<Response> {
  return handlePrescriptionRequest(request)
}

export async function OPTIONS(request: Request): Promise<Response> {
  return handlePrescriptionRequest(request)
}
