import { useState } from "react"
import chatIcon from "../assets/chat.png"
import toast from "react-hot-toast";
import { createRoom as createRoomApi, joinChat as joinChatApi } from "../services/RoomService";
import useChatContext from "../context/ChatContext";
import { useNavigate } from "react-router";

const JoinCreateChat = () => {
    const [detail, setDetail] = useState({
        roomId: '',
        userName: ''
    });

    const { roomId, userName, setRoomId, setCurrentUser, setConnected } = useChatContext();
    const navigate = useNavigate();

    function handleChangeInputChange(event) {
        setDetail({
            ...detail,
            [event.target.name]: event.target.value,
        })
    }

    function validateForm() {
        if (detail.roomId === "" || detail.userName === "") {
            toast.error("Invalid Input!!")
            return false;
        }
        return true;
    }

    async function joinChat() {
        if (validateForm()) {
            try {
                const room = await joinChatApi(detail.roomId);
                toast.success("Chat Joined Successfully.")
                setRoomId(room.roomId)
                setCurrentUser(detail.userName)
                setConnected(true)
                navigate("/chat")

            } catch (error) {
                if (error.status == 400) {
                    toast.error(error.response.data);
                    console.log(error);
                }
            }

        }
    }

    async function createRoom() {
        if (validateForm()) {
            try {
                const response = await createRoomApi(detail.roomId);
                toast.success("Room Created Successfully.")
                // join room.
                setCurrentUser(detail.userName)
                setRoomId(detail.roomId)
                setConnected(true)
                //forward to chat page.
                navigate("/chat")


            } catch (error) {
                if (error.status == 400) {
                    toast.error("Room already exists with this roomId.");
                }
                else {

                    console.log(error);
                }
            }
        }
    }

    return (
        <div className='min-h-screen flex items-center justify-center'>

            <div className=' rounded dark:bg-gray-900 shadow p-10  w-full max-w-md '>
                <img src={chatIcon} className="w-18 mx-auto" />
                <h1 className='text-2xl font-semibold text-center mb6'>Join Room / Create Room</h1>
                <div className="mt-6">
                    <label htmlFor='name' className='block font-medium mb-2'>Your Name </label>
                    <input
                        onChange={handleChangeInputChange}
                        value={detail.userName}
                        name="userName"
                        placeholder="Enter the name..."
                        type="text"
                        id='name'
                        className='w-full dark:bg-gray-600 px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                {/* RoomId div */}
                <div className="mt-6">
                    <label htmlFor='roomId' className='block font-medium mb-2'>Room Id </label>
                    <input
                        onChange={handleChangeInputChange}
                        value={detail.roomId}
                        name="roomId"
                        placeholder="Enter the RoomId..."
                        type="text"
                        id='roomId'
                        className='w-full dark:bg-gray-600 px-4 py-2 border dark:border-gray-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500'
                    />
                </div>

                {/* button  */}

                <div className='flex justify-center gap-2 mt-4'>
                    <button onClick={joinChat} className='px-3 py-2 dark:bg-blue-500 hover:dark:bg-blue-800 rounded-full'>Join Room</button>

                    <button onClick={createRoom} className='px-3 py-2 dark:bg-orange-500 hover:dark:bg-orange-800 rounded-full'>Create Room</button>

                </div>



            </div>

        </div>
    )
}

export default JoinCreateChat