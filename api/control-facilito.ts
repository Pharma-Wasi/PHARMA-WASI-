import { handleControlFacilitoRequest } from '../netlify/functions/control-facilito.js'

export async function GET(request: Request): Promise<Response> {
  return handleControlFacilitoRequest(request)
}

export async function OPTIONS(request: Request): Promise<Response> {
  return handleControlFacilitoRequest(request)
}
