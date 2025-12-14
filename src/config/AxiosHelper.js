import axios from "axios"
export const baseUrl = 'http://172.236.189.171:8888';

export const httpClient = axios.create({
    baseURL: baseUrl,
    // timeout: 1000,
    // headers: {
    //     'Content-Type': 'application/json'
    // }  
})