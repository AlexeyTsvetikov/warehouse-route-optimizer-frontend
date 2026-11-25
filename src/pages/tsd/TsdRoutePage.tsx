import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { routingService, type RouteResponse } from '../../services/routingService';

export function TsdRoutePage() {
    const [result, setResult] = useState<RouteResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);

    useEffect(() => {
        let isCancelled = false;

        const loadRoute = async () => {
            setLoading(true);
            setErrorMessage(null);
            try {
                const data = await routingService.getMyRoute(0.0, 0.0);
                if (!isCancelled) {
                    setResult(data);
                }
            } catch {
                if (!isCancelled) {
                    setErrorMessage('Не удалось рассчитать маршрут');
                }
            } finally {
                if (!isCancelled) {
                    setLoading(false);
                }
            }
        };

        void loadRoute();

        return () => {
            isCancelled = true;
        };
    }, []);

    const savedDistance = result
        ? Math.round((result.fifoDistance - result.tspDistance) * 100) / 100
        : 0;

    const savedPercent =
        result && result.fifoDistance > 0
            ? Math.round((1 - result.tspDistance / result.fifoDistance) * 100)
            : 0;

    return (
        <div className="card card-custom" style={{ minHeight: '75vh', display: 'flex', flexDirection: 'column' }}>
            <div className="p-3 border-bottom text-center">
                <h5 className="mb-0 text-dark fw-bold">
                    <i className="bi bi-signpost-split me-2"></i> Маршрут
                </h5>
            </div>

            {loading ? (
                <div className="p-5 text-center text-muted">Расчёт маршрута...</div>
            ) : errorMessage || !result ? (
                <div className="p-3">
                    <div className="alert alert-danger">{errorMessage || 'Данные маршрута недоступны'}</div>
                    <Link to="/tsd/tasks" className="btn btn-outline-secondary w-100">
                        <i className="bi bi-arrow-left me-1"></i> Назад к задачам
                    </Link>
                </div>
            ) : result.tspOrder.length === 0 ? (
                <div className="p-4 text-center text-muted my-auto">
                    <i className="bi bi-inbox" style={{ fontSize: '3.5rem' }}></i>
                    <p className="mt-2 mb-3">Нет назначенных или активных задач для построения маршрута</p>
                    <Link to="/tsd/tasks" className="btn btn-outline-secondary">
                        <i className="bi bi-arrow-left me-1"></i> Перейти к задачам
                    </Link>
                </div>
            ) : (
                <>
                    <div className="p-3 border-bottom bg-light">
                        <div className="row text-center">
                            <div className="col-4">
                                <small className="text-muted d-block">Стандартный (FIFO)</small>
                                <strong>{result.fifoDistance} м</strong>
                            </div>
                            <div className="col-4">
                                <small className="text-muted d-block">Оптимизированный</small>
                                <strong className="text-success">{result.tspDistance} м</strong>
                            </div>
                            <div className="col-4">
                                <small className="text-muted d-block">Экономия</small>
                                <strong className="text-success">
                                    {savedDistance} м ({savedPercent}%)
                                </strong>
                            </div>
                        </div>
                    </div>

                    <div className="p-3 overflow-auto" style={{ flex: 1 }}>
                        <div className="row g-2">
                            <div className="col-6">
                                <h6 className="text-muted mb-2 small fw-bold">Стандартный порядок (FIFO)</h6>
                                <div className="d-flex flex-column gap-2">
                                    {result.fifoOrder.map((task, idx) => (
                                        <Link
                                            key={task.id}
                                            to={`/tsd/tasks/${task.id}`}
                                            className="d-flex align-items-center gap-2 p-2 bg-light rounded text-decoration-none text-dark"
                                        >
                                            <span className="badge bg-secondary rounded-pill">{idx + 1}</span>
                                            <div className="overflow-hidden">
                                                <strong className="d-block text-truncate">
                                                    {task.sourceLocationCode || task.targetLocationCode || '—'}
                                                </strong>
                                                <small className="text-muted d-block text-truncate">
                                                    {task.productSku}
                                                </small>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            <div className="col-6">
                                <h6 className="text-success mb-2 small fw-bold">Оптимизированный порядок</h6>
                                <div className="d-flex flex-column gap-2">
                                    {result.tspOrder.map((task, idx) => (
                                        <Link
                                            key={task.id}
                                            to={`/tsd/tasks/${task.id}`}
                                            className="d-flex align-items-center gap-2 p-2 bg-light rounded text-decoration-none text-dark"
                                        >
                                            <span className="badge bg-success rounded-pill">{idx + 1}</span>
                                            <div className="overflow-hidden">
                                                <strong className="d-block text-truncate">
                                                    {task.sourceLocationCode || task.targetLocationCode || '—'}
                                                </strong>
                                                <small className="text-muted d-block text-truncate">
                                                    {task.productSku}
                                                </small>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="p-3 border-top">
                        <Link to="/tsd/tasks" className="btn btn-outline-secondary w-100">
                            <i className="bi bi-arrow-left me-1"></i> Назад к задачам
                        </Link>
                    </div>
                </>
            )}
        </div>
    );
}
