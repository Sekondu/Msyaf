
type ApiOptions = {
    method: 'GET' | 'PUT' | 'POST' | 'DELETE' | 'PATCH',
    headers?: Record<string, string>,
    auth?: boolean,
    body?: unknown,
    role?: 'LISTER' | 'ADMIN'
}

const jwt_key = "JWT_TOKEN_KEY"
const admin_token = "msyaf_admin_token"
const BASE_URL = import.meta.env.VITE_API_URL
const API_PREFIX = import.meta.env.VITE_API_PREFIX

export function getToken(role) {

    const token = localStorage.getItem(role === 'LISTER' ? jwt_key : admin_token)

    if(!token) return
    return token
}

class ApiError extends Error {
    status: number
    body: unknown
    constructor(status: number, body: unknown) {
        super(`API ${status}: ${typeof body === 'string' ? body : JSON.stringify(body)}`)
        this.status = status
        this.body = body
    }
}

export async function apiFetch(path, opts : ApiOptions = {}): Promise<T> {
    const { method = 'GET', auth = true, headers: extraHeaders = {}, body, role = 'LISTER'} = opts;
    const headers = {...(extraHeaders ?? {})}

    if(body !== undefined) headers['content-type'] = 'application/json'

    if(auth){
        const token = getToken(role)

        if(token) headers['authorization'] = `Bearer ${token}`
    }

    const ctrl = new AbortController()

    const timer = window.setTimeout(() => ctrl.abort(), 10_000)

    try{
        const res = await fetch(`${BASE_URL}/${API_PREFIX}/${path}`,{
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
            signal: ctrl.signal
        })

        let data: any;

        if(res.ok){

            const ContentType = res.headers.get('content-type') ?? ''

            if(ContentType.includes('application/json')) data = await res.json()
            else data = await res.text()

            console.log(data.message ? data.message : "")

            return data
        }
        else{
        data = await res.json()
        const backendMsg = data?.error?.message || "something went wrong"

        throw new Error(backendMsg);
        }
    }
    catch(err){
        if(err instanceof DOMException && err.name == 'AbortError'){
            throw new ApiError(0, 'Request Timed Out')
        }
        throw err
    }
    finally{
        window.clearTimeout(timer)
    }
}