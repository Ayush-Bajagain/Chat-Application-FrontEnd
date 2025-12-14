import { httpClient } from "../config/AxiosHelper"

export const createRoom = async (roomDetail) => {
    const response = await httpClient.post(`/api/v1/rooms`, roomDetail, {
        headers:{
            "Content-Type": "text/plain"
        }
    }
    )
    return response.data;
};

export const joinChat = async (roomId) => {
    const response = await httpClient.get(`api/v1/rooms/${roomId}`)
    return response.data; 
}

export const getMessage = async(roomId, size = 100, page = 0) => {
    const response = await httpClient.get(`api/v1/rooms/${roomId}/messages?size=${size}&page=${page}`)
    return response.data;
}


