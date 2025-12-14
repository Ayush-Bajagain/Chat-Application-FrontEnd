import axios from "axios"
export const baseUrl = 'https://chat-api.ayushbajagain.com.np';

export const httpClient = axios.create({
    baseURL: baseUrl,
    // timeout: 1000,
    // headers: {
    //     'Content-Type': 'application/json'
    // }  
})
