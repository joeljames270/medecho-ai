import React, { useState, useRef, useEffect } from 'react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from './ui/sheet';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ScrollArea } from './ui/scroll-area';
import { Send, Bot, User } from 'lucide-react';
import { toast } from 'sonner';

export default function ChatDrawer({ open, onOpenChange, caseData }) {
  const [messages, setMessages] = useState([
    {
      id: '1',
      role: 'assistant',
      content: `Hi! I'm here to help you understand this audio case better. You can ask me questions about the patient presentation, analysis, or any medical concepts related to this case.`,
      timestamp: new Date().toISOString(),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate AI response (In production, this would call your RAG backend)
    setTimeout(() => {
      const mockResponses = [
        `Based on the case analysis, ${input.toLowerCase().includes('question') ? 'the questions that were asked covered the essential elements of the patient history, including chief complaint, pain characteristics, and medical history.' : input.toLowerCase().includes('gap') ? 'the main gaps identified were incomplete cardiac risk factor assessment and missing details about pain progression over time.' : input.toLowerCase().includes('improve') ? 'to improve your presentation, consider using the OPQRST mnemonic for pain assessment and be more systematic with family history.' : 'this is a case of a 45-year-old male presenting with chest pain. The presentation covered key areas but missed some important details.'}`,
        `Let me explain: ${input.toLowerCase().includes('why') ? 'Family history is crucial in cardiac cases as it helps assess genetic risk factors for coronary artery disease.' : input.toLowerCase().includes('how') ? 'To conduct a more thorough history, use systematic approaches like OPQRST (Onset, Provocation, Quality, Radiation, Severity, Time) for pain assessment.' : input.toLowerCase().includes('what') ? 'The analysis shows that the presentation was good overall but could be enhanced by including more comprehensive family and social history.' : 'this helps identify risk factors and guide differential diagnosis.'}`,
        `Good question! ${input.toLowerCase().includes('score') ? 'The overall score of 7.5/10 reflects a solid presentation with room for improvement in systematic history taking.' : input.toLowerCase().includes('feedback') ? 'The feedback highlights both strengths (clear communication) and areas for growth (more thorough history taking).' : 'The key to improving medical presentations is systematic approach and thoroughness in history taking.'}`
      ];

      const aiMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: mockResponses[Math.floor(Math.random() * mockResponses.length)],
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg flex flex-col p-0">
        <SheetHeader className="px-6 py-4 border-b border-blue-100 bg-gradient-to-r from-blue-50 to-white">
          <SheetTitle className="flex items-center text-blue-900">
            <Bot className="w-5 h-5 mr-2 text-blue-600" />
            Case Assistant
          </SheetTitle>
          <SheetDescription>
            Ask questions about "{caseData?.caseName || 'this case'}"
          </SheetDescription>
        </SheetHeader>

        {/* Chat Messages */}
        <ScrollArea ref={scrollRef} className="flex-1 px-6 py-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                data-testid={`chat-message-${message.role}`}
              >
                <div
                  className={`flex max-w-[85%] ${
                    message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                  } items-start space-x-2`}
                >
                  <div
                    className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${
                      message.role === 'user' ? 'bg-blue-600 ml-2' : 'bg-gray-200 mr-2'
                    }`}
                  >
                    {message.role === 'user' ? (
                      <User className="w-4 h-4 text-white" />
                    ) : (
                      <Bot className="w-4 h-4 text-gray-700" />
                    )}
                  </div>
                  <div
                    className={`rounded-lg px-4 py-2 ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <span
                      className={`text-xs mt-1 block ${
                        message.role === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}
                    >
                      {new Date(message.timestamp).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-start space-x-2">
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center mr-2">
                    <Bot className="w-4 h-4 text-gray-700" />
                  </div>
                  <div className="bg-gray-100 rounded-lg px-4 py-2">
                    <div className="flex space-x-2">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input Area */}
        <div className="px-6 py-4 border-t border-blue-100 bg-white">
          <div className="flex space-x-2">
            <Input
              placeholder="Ask a question about this case..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              className="flex-1 border-blue-200 focus:border-blue-400"
              disabled={isLoading}
              data-testid="chat-input"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="bg-blue-600 hover:bg-blue-700"
              data-testid="chat-send-button"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            💡 Tip: Ask about missed questions, gaps, or how to improve your presentation
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
