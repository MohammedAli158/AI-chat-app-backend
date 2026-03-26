import OpenAI from "openai";
import type { AssistantStream } from "openai/lib/AssistantStream";
import { RunCancelParams } from "openai/resources/evals/runs/runs";
import type {Channel,Event,MessageResponse,StreamChat} from 'stream-chat';
export default class OpenAiResponseHandler {
    private message_text=""
    private chunk_counter=0
    private is_done=false
    private run_id=""
    private last_update_time=0
    constructor(
        private readonly openai:OpenAI,
        private readonly OpenaiThread:OpenAI.Beta.Threads.Thread,
        private readonly assistantStream:AssistantStream,
        private readonly channel:Channel,
        private readonly chatClient:StreamChat,
        private readonly message:MessageResponse,
        private readonly onDispose:()=>void
    ){
       this.chatClient.on("ai_indicator.stop",this.handleStopGeneration)
    }
    private  handleStopGeneration = async (event:Event) =>{

        if (!this.OpenaiThread || !this.openai || this.run_id || this.message.id != event.message_id) {
            
            return;
        }
        try {
            await this.openai.beta.threads.runs.cancel(
                this.run_id,
                {thread_id:this.OpenaiThread.id}
            )
        } catch (error) {
        }
        await this.channel.sendEvent({type:"ai_indicator.clear",cid:this.message.cid,message_id:this.message.id})
        this.dispose();
    }
     run = async()=>{}
    dispose = ()=>{
        if (this.is_done) {
            return;
        }
        this.is_done=true
        this.chatClient.off("ai_indicator.stop",this.handleStopGeneration)
        this.onDispose()
    }
    private performWebSearch = async (query:string):Promise<string>=>{
        const tavily_key = process.env.TAVILY_API_KEY;
        if (!tavily_key) {
            return Promise.reject(new Error("Tavily API key problem"));
        }
        try {
           const response = await  fetch("https://api.tavily.com/search", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${tavily_key}`,
            },
            body: JSON.stringify({ query,search_depth:'fast',include_answers:true,include_raw_content:false })
        })
        if (!response.ok) {
                        const errorMessage = await response.text();
                        throw new Error(`Tavily API error: ${response.status} ${response.statusText} - ${errorMessage}`);
        }
        const data = await response.json();
        console.log("Tavily API response for search ",query," is ", data);
        return JSON.stringify(data);
        } catch (error:any) {
            return JSON.stringify({error:'Error in tavily search' ,detail: error.message });
        }
    }
    private handleError = async (error:Error) =>{
        if (this.is_done) {
            return;
        }
        await this.channel.sendEvent({type:"ai_indicator.update",cid:this.message.cid,message_id:this.message.id,ai_state:"AI_STATE_ERROR"})
        await this.chatClient.partialUpdateMessage(this.message.id,{set:{text:error.message || "Error while generating response"}})

    }

}
