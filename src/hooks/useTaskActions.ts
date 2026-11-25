import { useState, useCallback } from 'react';
import { taskService } from '../services/taskService';
import type { WarehouseTaskResponse } from '../types/task';
import {getErrorMessage} from "../utils/errorUtils.ts";

interface UseTaskActionsOptions {
    task: WarehouseTaskResponse | null;
    onTaskUpdated: (updated: WarehouseTaskResponse) => void;
    onAfterComplete?: (updated: WarehouseTaskResponse) => void;
    onAfterCancel: () => void;
    setErrorMessage: (msg: string | null) => void;
}

export function useTaskActions({
                                   task,
                                   onTaskUpdated,
                                   onAfterComplete,
                                   onAfterCancel,
                                   setErrorMessage,
                               }: UseTaskActionsOptions) {
    const [actionLoading, setActionLoading] = useState(false);

    const assignUser = useCallback(
        async (username: string, emptyError = 'Не выбран оператор.'): Promise<boolean> => {
            if (!task) return false;
            const trimmed = username.trim();
            if (!trimmed) {
                setErrorMessage(emptyError);
                return false;
            }

            setActionLoading(true);
            setErrorMessage(null);
            try {
                const updated = await taskService.assign(task.id, trimmed);
                onTaskUpdated(updated);
                return true;
            } catch (err) {
                setErrorMessage(getErrorMessage(err, 'Ошибка при назначении задачи'));
                return false;
            } finally {
                setActionLoading(false);
            }
        },
        [task, onTaskUpdated, setErrorMessage]
    );

    const handleStart = useCallback(async () => {
        if (!task) return;
        setActionLoading(true);
        setErrorMessage(null);
        try {
            const updated = await taskService.start(task.id);
            onTaskUpdated(updated);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при запуске задачи'));
        } finally {
            setActionLoading(false);
        }
    }, [task, onTaskUpdated, setErrorMessage]);

    const completeTask = useCallback(
        async (confirmedQuantityStr: string) => {
            if (!task) return;
            setActionLoading(true);
            setErrorMessage(null);
            try {
                const qty =
                    confirmedQuantityStr.trim() !== '' ? Number(confirmedQuantityStr) : undefined;
                const updated = await taskService.complete(task.id, qty);
                if (onAfterComplete) {
                    onAfterComplete(updated);
                } else {
                    onTaskUpdated(updated);
                }
            } catch (err) {
                setErrorMessage(getErrorMessage(err, 'Ошибка при завершении задачи'));
            } finally {
                setActionLoading(false);
            }
        },
        [task, onTaskUpdated, onAfterComplete, setErrorMessage]
    );

    const handleCancel = useCallback(async () => {
        if (!task) return;
        if (!window.confirm('Отменить задачу?')) return;

        setActionLoading(true);
        setErrorMessage(null);
        try {
            await taskService.delete(task.id);
            onAfterCancel();
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при отмене задачи'));
        } finally {
            setActionLoading(false);
        }
    }, [task, onAfterCancel, setErrorMessage]);

    return {
        actionLoading,
        assignUser,
        handleStart,
        completeTask,
        handleCancel,
    };
}
