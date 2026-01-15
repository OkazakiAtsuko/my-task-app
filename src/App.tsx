import { useState, useEffect } from 'react'
import { Plus, Trash2, CheckCircle, Circle, GripVertical, LogOut } from 'lucide-react';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd'
import { supabase } from './lib/supabase' // 先ほど作成したファイルをインポート
import Auth from './components/Auth.tsx' // 作成したAuthコンポーネント

interface Todo {
  id: number;
  text: string;
  is_completed: boolean;
}

function App() {
  const [session, setSession] = useState<any>(null)
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputValue, setInputValue] = useState("");

  const fetchTodos = async () => {
    const { data, error } = await supabase
      .from('todos')
      .select('*')
      .order('id', { ascending: true });
    
    if (error) {
      console.error('Error fetching:', error);
    } else {
      setTodos(data || []);
    }
  };

  useEffect(() => {
    const initialize = async () => {
      //現在のセッションを確実に取得
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      if (session) {
        console.log("Session found, fetching todos...");
        fetchTodos();
      }
    };

    initialize();

    //状態変化の監視
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) {
        fetchTodos();
      } else {
        setTodos([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  //ログアウト処理
  const handleLogout = async () => {
    await supabase.auth.signOut()
  }

  //ログインしていない場合はログイン画面を表示
  if (!session) {
    return <Auth />
  }

  //タスクの追加
  const addTodo = async () => {
    if (!inputValue) return;
    
    const { data, error } = await supabase
      .from('todos')
      .insert([{ text: inputValue, is_completed: false }])
      .select();

    if (error) {
      console.error('Error adding:', error);
    } else if (data) {
      setTodos([...todos, data[0]]);
      setInputValue("");
    }
  };

  //タスク件数の計算
  const remainingTasks = todos.filter(t => !t.is_completed).length;

  //完了状態の切り替え
  const toggleTodo = async (id: number, currentStatus: boolean) => {
    const { error } = await supabase
      .from('todos')
      .update({ is_completed: !currentStatus })
      .eq('id', id);

    if (error) {
      console.error('Error toggling:', error);
    } else {
      setTodos(todos.map(todo => 
        todo.id === id ? { ...todo, is_completed: !todo.is_completed } : todo
      ));
    }
  };

  //タスクの削除
  const deleteTodo = async (id: number) => {
    const { error } = await supabase
      .from('todos')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting:', error);
    } else {
      setTodos(todos.filter(todo => todo.id !== id)); 
    }
  };

  //並び替え（ドラッグ＆ドロップ）
  //まずはフロントのみで動作
  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return; 
    const items = Array.from(todos); 
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem); 
    setTodos(items);
  };

  //全件削除
  const clearCompleted = async () => {
  const { error } = await supabase
    .from('todos')
    .delete()
    .eq('is_completed', true);

  if (!error) {
    setTodos(todos.filter(t => !t.is_completed));
  }
};

return (
    <div className="min-h-screen bg-slate-50">
      {/* ヘッダーの追加 */}
      <header className="bg-white border-b border-slate-200 px-6 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
            {session.user.email?.[0].toUpperCase()}
          </div>
          <span className="text-sm font-medium text-slate-600 hidden sm:inline">
            {session.user.email}
          </span>
        </div>
        <button 
          onClick={handleLogout}
          className="text-sm text-slate-500 hover:text-red-500 transition-colors flex items-center gap-1"
        >
          <LogOut size={16} /> ログアウト
        </button>
      </header>

      <div className="py-12 px-4">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
        <div className="p-6 bg-linear-to-r from-blue-500 to-indigo-600">
          <h1 className="text-2xl font-bold text-white text-center">Task Manager</h1>
          <p className="text-blue-100 text-sm text-center mt-1">
            あと {remainingTasks} 件のタスクがあります
          </p>
          <div className="text-center">
            <button 
              onClick={clearCompleted}
              className="text-xs text-blue-200 hover:text-white underline mt-2"
            >
              完了済みをすべて削除
            </button>
          </div>
        </div>
        
        <div className="p-6">
          <div className="flex gap-2 mb-8">
            <input 
              className="flex-1 border border-slate-300 rounded-xl px-6 py-4 text-xl focus:ring-4 focus:ring-blue-500 outline-none transition-all shadow-inner text-slate-700"
              value={inputValue} 
              onChange={(e) => setInputValue(e.target.value)} 
              onKeyDown={(e) => e.key === 'Enter' && addTodo()} 
              placeholder="何をしますか？"
            />
            <button 
              onClick={addTodo}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 rounded-xl transition-colors"
            >
              <Plus size={28} />
            </button>
          </div>

          <DragDropContext onDragEnd={onDragEnd}>
            <Droppable droppableId="todo-list">
              {(provided) => (
                <ul 
                  {...provided.droppableProps} 
                  ref={provided.innerRef} 
                  className="space-y-3"
                >
                  {todos.map((todo, index) => (
                    <Draggable key={todo.id} draggableId={todo.id.toString()} index={index}>
                      {(provided) => (
                        <li
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 p-4 rounded-xl border border-slate-200 transition-all group w-full flex-nowrap"
                        >
                          <div {...provided.dragHandleProps} className="text-slate-400 shrink-0">
                            <GripVertical size={20} />
                          </div>

                          <div 
                            className="flex items-center gap-3 flex-1 min-w-0 cursor-pointer" 
                            onClick={() => toggleTodo(todo.id, todo.is_completed)}
                          >
                            <div className="shrink-0">
                              {todo.is_completed ? 
                                <CheckCircle className="text-green-500" /> : 
                                <Circle className="text-slate-300" />
                              }
                            </div>
                            <span className={`text-slate-700 font-medium truncate ${todo.is_completed ? 'line-through text-slate-400' : ''}`}>
                              {todo.text}
                            </span>
                          </div>

                          <button 
                            onClick={() => deleteTodo(todo.id)} 
                            className="text-slate-300 hover:text-red-500 shrink-0 p-1"
                          >
                            <Trash2 size={20} />
                          </button>
                        </li>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </ul>
              )}
            </Droppable>
          </DragDropContext>
        </div>
      </div>
      </div>
    </div>
  );
}

export default App;