import React, { useState } from 'react';
import { Modal } from './Modal';
import { Lead, Task, TaskStatus, TASK_STATUS_LABEL } from '../../types';
import { PlusIcon } from '../icons';
import { nowISO } from '../../utils';

interface TaskManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  lead: Lead;
  addTask: (leadId: string, task: Omit<Task, 'id' | 'lead_id' | 'created_at' | 'updated_at'>) => void;
  updateTask: (leadId: string, task: Task) => void;
  deleteTask: (leadId: string, taskId: string) => void;
}

const taskStatusColors: Record<TaskStatus, string> = {
  [TaskStatus.TODO]: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  [TaskStatus.IN_PROGRESS]: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
  [TaskStatus.COMPLETED]: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
};

const TaskForm: React.FC<{
    task?: Task | null;
    onSave: (data: Omit<Task, 'id' | 'lead_id' | 'created_at' | 'updated_at'> | Task) => void;
    onCancel: () => void;
}> = ({ task, onSave, onCancel }) => {
    const [title, setTitle] = useState(task?.title || '');
    const [dueDate, setDueDate] = useState(task?.due_date.split('T')[0] || '');
    const [status, setStatus] = useState<TaskStatus>(task?.status || TaskStatus.TODO);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!title || !dueDate) {
            alert('Please fill in all fields.');
            return;
        }
        const taskData = {
            title,
            due_date: nowISO(), // This will be set on save, but needs a placeholder
            status,
        };
        
        try {
          taskData.due_date = new Date(dueDate).toISOString() as any;
        } catch(e) {
            alert('Invalid date format');
            return;
        }


        if (task) {
            onSave({ ...task, ...taskData });
        } else {
            onSave(taskData);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="p-4 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-4">
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Task Title"
                className="w-full p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
                required
            />
            <div className="grid grid-cols-2 gap-4">
                 <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
                    required
                />
                <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full p-2 border rounded bg-white dark:bg-dark-card dark:border-slate-600"
                >
                    {Object.values(TaskStatus).map(s => <option key={s} value={s}>{TASK_STATUS_LABEL[s]}</option>)}
                </select>
            </div>
            <div className="flex justify-end gap-2">
                <button type="button" onClick={onCancel} className="px-3 py-1 rounded bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-sm">Cancel</button>
                <button type="submit" className="px-3 py-1 rounded bg-sky-500 text-white hover:bg-sky-600 text-sm">
                    {task ? 'Update Task' : 'Add Task'}
                </button>
            </div>
        </form>
    );
};

export const TaskManagementModal: React.FC<TaskManagementModalProps> = ({ isOpen, onClose, lead, addTask, updateTask, deleteTask }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleAddTask = (taskData: Omit<Task, 'id' | 'lead_id' | 'created_at' | 'updated_at'>) => {
    addTask(lead.id, taskData);
    setIsAdding(false);
  };
  
  const handleUpdateTask = (updatedTask: Task) => {
    updateTask(lead.id, updatedTask);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      deleteTask(lead.id, taskId);
    }
  };
  
  const sortedTasks = [...(lead.tasks || [])].sort((a,b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime());

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Tasks for ${lead.company}`}>
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="font-semibold">Task List</h4>
          {!isAdding && !editingTask && (
            <button onClick={() => setIsAdding(true)} className="flex items-center gap-1 px-3 py-1 rounded bg-sky-500 text-white hover:bg-sky-600 text-sm">
              <PlusIcon className="w-4 h-4" /> Add Task
            </button>
          )}
        </div>
        
        {(isAdding || editingTask) && (
            <TaskForm 
                task={editingTask}
                onSave={editingTask ? handleUpdateTask : handleAddTask}
                onCancel={() => { setIsAdding(false); setEditingTask(null); }}
            />
        )}
        
        <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
            {sortedTasks.length > 0 ? (
                sortedTasks.map(task => (
                    <div key={task.id} className="p-3 bg-white dark:bg-dark-card rounded-lg shadow-sm flex items-center justify-between">
                       <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-100">{task.title}</p>
                            <p className="text-sm text-slate-500">Due: {new Date(task.due_date).toLocaleDateString()}</p>
                       </div>
                       <div className="flex items-center gap-4">
                          <span className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${taskStatusColors[task.status]}`}>{TASK_STATUS_LABEL[task.status]}</span>
                          <div className="flex gap-2">
                               <button onClick={() => setEditingTask(task)} className="text-xs bg-slate-200 dark:bg-slate-600 px-2 py-1 rounded hover:bg-slate-300 dark:hover:bg-slate-500">Edit</button>
                               <button onClick={() => handleDeleteTask(task.id)} className="text-xs bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-2 py-1 rounded hover:bg-red-200 dark:hover:bg-red-800">Delete</button>
                          </div>
                       </div>
                    </div>
                ))
            ) : (
                <p className="text-center text-slate-500 py-4">No tasks yet.</p>
            )}
        </div>
      </div>
    </Modal>
  );
};
