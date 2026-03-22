import type {Channel,StreamChat,User} from 'stream-chat'
export interface AIAgent{
    user?:User
    channel:Channel
    chatClient:StreamChat
    init:()=>Promise<void>
    dispose:()=>Promise<void>
    getLastInteraction:()=>number
}
export enum AgentPlatform{
    OPENAI='openai',
    WRITING_ASSISTANT='writing_assistant'
}
export type WritingMessage ={
    custom?:{
        messageType?:'user_input' | 'ai_response' | 'system_message',
        writingTask?:string,
        suggestions?:string[]
    }
}