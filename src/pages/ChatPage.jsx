import React, { useEffect, useRef, useState } from 'react'
import { MdAttachFile, MdSend } from 'react-icons/md';
import useChatContext from '../context/ChatContext';
import { useNavigate } from 'react-router';
import SockJS from 'sockjs-client';
import { baseUrl } from '../config/AxiosHelper';
import { Stomp } from '@stomp/stompjs';
import toast from 'react-hot-toast';
import { getMessage as getMessageApi } from "../services/RoomService";

const ChatPage = () => {
    const { roomId, currentUser, connected } = useChatContext();
    const navigate = useNavigate();

    useEffect(() => {
        if (!connected) {
            navigate("/")
        }
    }, [connected, roomId, currentUser])

    const [message, setMessage] = useState([]);
    const [input, setInput] = useState("");
    const [stompClient, setStompClient] = useState("");
    const chatBoxRef = useRef(null);
    const [isUserAtBottom, setIsUserAtBottom] = useState(true);

    // Load the messages when page initializes
    useEffect(() => {
        async function loadMessage() {
            try {
                const messages = await getMessageApi(roomId);
                setMessage(messages);
            } catch (error) {
                console.error(error);
            }
        }
        loadMessage();
    }, [roomId]);

    // Detect if user scrolls up or stays near bottom
    useEffect(() => {
        if (!chatBoxRef.current) return;

        const chatBox = chatBoxRef.current;

        const handleScroll = () => {
            const isAtBottom =
                chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 100;
            setIsUserAtBottom(isAtBottom);
        };

        chatBox.addEventListener("scroll", handleScroll);
        return () => chatBox.removeEventListener("scroll", handleScroll);
    }, []);

    // Auto-scroll when new message arrives (only if user is near bottom)
    useEffect(() => {
        if (!chatBoxRef.current || !isUserAtBottom) return;

        chatBoxRef.current.scrollTo({
            top: chatBoxRef.current.scrollHeight,
            behavior: "smooth",
        });
    }, [message, isUserAtBottom]);

    // Initialize STOMP client
    useEffect(() => {
        const connectWebSocket = () => {
            const socket = new SockJS(`${baseUrl}/chat`);
            const client = Stomp.over(socket);

            client.connect({}, () => {
                setStompClient(client);
                toast.success("Connected.");

                client.subscribe(`/topic/room/${roomId}`, (msg) => {
                    const newMessage = JSON.parse(msg.body);
                    setMessage((prev) => [...prev, newMessage]);
                });
            });
        };

        connectWebSocket();
    }, [roomId]);

    // Send message handler
    const sendMessage = async () => {
        if (stompClient && connected && input.trim()) {
            const msg = {
                sender: currentUser,
                content: input,
                roomId: roomId
            };

            stompClient.send(`/app/sendMessage/${roomId}`, {}, JSON.stringify(msg));
            setInput("");
        }
    };

    return (
        <div>
            <header className='flex justify-around items-center bg-gray-800 fixed w-full h-20 border border-gray-700 py-4'>
                <div>
                    <h1 className='text-lg font-semibold'>
                        Room: <span>Family Room</span>
                    </h1>
                </div>
                <div>
                    <h1>
                        User: <span>{currentUser}</span>
                    </h1>
                </div>
                <div>
                    <button className='dark:bg-red-500 dark:hover:bg-red-700 px-3 py-2 rounded-full'>
                        Leave Chat
                    </button>
                </div>
            </header>

            {/* Chat Body Section */}
            <main
                ref={chatBoxRef}
                className='h-screen border py-20 px-10 overflow-auto w-2/3 mx-auto bg-gray-500'
            >
                {message.map((msg, index) => (
                    <div key={index} className={`flex ${msg.sender === currentUser ? "justify-end" : "justify-start"}`}>
                        <div className={`my-1 ${msg.sender === currentUser ? "bg-blue-600" : "bg-gray-400"} p-2 rounded-lg flex`}>
                            <div className='flex flex-row gap-2 items-center pl-2'>
                                <img src="https://avatar.iran.liara.run/public/17" alt="" className='w-10 h-10' />
                                <div className='flex flex-col gap-1'>
                                    <p className='font-sm font-bold'>{msg.sender}</p>
                                    <p>{msg.content}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </main>

            {/* Input Message Container */}
            <div className='fixed bottom-0 w-full h-16 bg-gray-800'>
                <div className='h-full px-2 rounded w-2/3 mx-auto border dark:border-gray-800 flex items-center justify-between'>
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        type='text'
                        placeholder='Type your message here...'
                        className='dark:bg-gray-900 px-3 py-2 h-[80%] w-full rounded-full dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
                    />
                    <div className='flex gap-2'>
                        <button className='dark:bg-purple-600 h-12 w-12 rounded-full cursor-pointer flex justify-center items-center'>
                            <MdAttachFile size={20} />
                        </button>
                        <button onClick={sendMessage} className='dark:bg-green-600 h-12 w-12 rounded-full cursor-pointer flex justify-center items-center'>
                            <MdSend size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatPage;

















// import React, { useEffect, useRef, useState } from 'react'
// import { MdAttachFile, MdSend } from 'react-icons/md';
// import useChatContext from '../context/ChatContext';
// import { useNavigate } from 'react-router';
// import SockJS from 'sockjs-client';
// import { baseUrl } from '../config/AxiosHelper';
// import { Stomp } from '@stomp/stompjs';
// import toast from 'react-hot-toast';
// import { getMessage as getMessageApi } from "../services/RoomService";


// const ChatPage = () => {

//     const { roomId, currentUser, connected } = useChatContext();
//     // console.log(roomId)
//     // console.log(currentUser)
//     // console.log(connected)

//     const navigate = useNavigate();
//     useEffect(() => {
//         if (!connected) {
//             navigate("/")
//         }
//     }, [connected, roomId, currentUser])


//     const [message, setMessage] = useState([]);
//     const [input, setInput] = useState([]);
//     const [stompClient, setStompClient] = useState("");
//     const inputRef = useRef(null);
//     const chatBoxRef = useRef(null);



//     //load the messages (page init)
//     useEffect(() => {
//         async function loadMessage() {
//             try {
//                 const message = await getMessageApi(roomId);
//                 // console.log(message);
//                 setMessage(message);

//             } catch (error) {

//             }
//         }
//         loadMessage();
//     })


//     //scroll down
//     // useEffect(() => {
//     //     if (chatBoxRef.current) {
//     //         chatBoxRef.current.scroll({
//     //             top: chatBoxRef.current.scrollHeight,
//     //             behavior: 'smooth'
//     //         });
//     //     }
//     // }, [message]);

//     useEffect(() => {
//         if (!chatBoxRef.current) return;

//         const chatBox = chatBoxRef.current;
//         const isAtBottom =
//             chatBox.scrollHeight - chatBox.scrollTop - chatBox.clientHeight < 100;

//         if (isAtBottom) {
//             chatBox.scrollTo({
//                 top: chatBox.scrollHeight,
//                 behavior: "smooth",
//             });
//         }
//     }, [message]);



//     //init the stomp client (subscribe)
//     useEffect(() => {
//         const connectWebSocket = () => {

//             //SockJS
//             const socket = new SockJS(`${baseUrl}/chat`);

//             const client = Stomp.over(socket);

//             client.connect({}, () => {
//                 setStompClient(client);

//                 toast.success("Connected.")
//                 client.subscribe(`/topic/room/${roomId}`, (message) => {
//                     console.log(message)
//                     const newMessage = JSON.parse(message.body);
//                     setMessage((prev) => [...prev, newMessage]);
//                     //rest of the code after receiving the message...............
//                 })
//             })
//         };

//         connectWebSocket();
//     }, [roomId])

//     //send message handle
//     const sendMessage = async () => {
//         if (stompClient && connected && input.trim()) {
//             console.log(input);

//             const message = {
//                 sender: currentUser,
//                 content: input,
//                 roomId: roomId
//             }

//             stompClient.send(`/app/sendMessage/${roomId}`, {}, JSON.stringify(message));
//             setInput("");

//         }
//     }

//     return (
//         <div className=''>
//             <header className='flex justify-around items-center bg-gray-800 fixed w-full h-20 border border-gray-700 py-4'>
//                 {/* room name container  */}
//                 <div>
//                     <h1 className='text-lg font-samibold'>
//                         Room: <span>Family Room</span>
//                     </h1>
//                 </div>

//                 {/* username container */}
//                 <div>
//                     <h1>
//                         User: <span>Ayush Bajagain</span>
//                     </h1>
//                 </div>

//                 {/* Leave Room Button */}
//                 <div>
//                     <button className='dark:bg-red-500 dark:hover:bg-red-700 px-3 py-2 rounded-full'>
//                         Leave Chat
//                     </button>
//                 </div>
//             </header>

//             {/* Chat Body Section */}
//             {/* <main ref={chatBoxRef} className='h-screen border py-20 px-10 overflow-auto w-2/3 mx-auto bg-gray-500 '>
//                 {message.map((message, index) => (
//                     <div key={index} className={`flex ${message.sender == currentUser ? "justify-end" : "justify-start"}`}>
//                         <div className={`my-1 ${message.sender === currentUser ? "bg-blue-600" : "bg-gray-400"} p-2 rounded-lg flex`}>
//                             <div className='flex flex-row gap-2 items-center pl-2'>
//                                 <img src="https://avatar.iran.liara.run/public/17" alt="" className='w-10 h-10' />
//                                 <div className=' flex flex-col gap-1'>
//                                     <p className='font-sm font-bold'>{message.sender}</p>
//                                     <p>{message.content}</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 ))
//                 }

//                 <div className='message_container'>
//                 </div>
//             </main> */}

//             <main
//                 ref={chatBoxRef}
//                 className='h-screen border py-20 px-10 overflow-auto w-2/3 mx-auto bg-gray-500 '
//             >
//                 {message.map((message, index) => (
//                     <div key={index} className={`flex ${message.sender === currentUser ? "justify-end" : "justify-start"}`}>
//                         <div className={`my-1 ${message.sender === currentUser ? "bg-blue-600" : "bg-gray-400"} p-2 rounded-lg flex`}>
//                             <div className='flex flex-row gap-2 items-center pl-2'>
//                                 <img src="https://avatar.iran.liara.run/public/17" alt="" className='w-10 h-10' />
//                                 <div className='flex flex-col gap-1'>
//                                     <p className='font-sm font-bold'>{message.sender}</p>
//                                     <p>{message.content}</p>
//                                 </div>
//                             </div>
//                         </div>
//                     </div>
//                 ))}
//             </main>



//             {/* input message container */}
//             <div className='fixed bottom-0 w-full  h-16 bg-gray-800'>
//                 <div className='h-full px-2 rounded w-2/3 mx-auto border dark:border-gray-800 flex items-center justify-between '>

//                     <input
//                         value={input}
//                         onChange={(e) => {
//                             setInput(e.target.value)
//                         }}
//                         type='text'
//                         placeholder='Type your message here...'
//                         className=' dark:bg-gray-900 px-3 py-2 h-[80%] w-full rounded-full dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500'
//                     />

//                     <div className='flex gap-2'>
//                         <button className='dark:bg-purple-600 h-12 w-12 rounded-full cursor-pointer flex justify-center items-center'>
//                             <MdAttachFile size={20} />
//                         </button>

//                         <button onClick={sendMessage} className='dark:bg-green-600 h-12 w-12 rounded-full cursor-pointer flex justify-center items-center'>
//                             <MdSend size={16} />
//                         </button>
//                     </div>
//                 </div>

//             </div>

//         </div>
//     )
// }

// export default ChatPage;