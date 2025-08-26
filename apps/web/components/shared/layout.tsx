import ChatComponent from "./chat/chat-component";



const ClaudeLayout: React.FC = () => {
    return (
      <div className="flex h-screen bg-background ">
 
        <div className="flex-1">
          <ChatComponent />
        </div>
      </div>
    );
  };
  
  export default ClaudeLayout;