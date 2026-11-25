import {useEffect, useState, type SyntheticEvent} from 'react';
import {Link, useNavigate, useParams, useSearchParams} from 'react-router-dom';
import {locationService} from '../../services/locationService';
import {
    LOCATION_TYPE_LABELS,
    type LocationRequest,
    type LocationType,
} from '../../types/location';
import {getErrorMessage} from "../../utils/errorUtils.ts";

const LOCATION_TYPES: LocationType[] = ['RECEIVING', 'BULK', 'PICKING', 'DISPATCH'];

export function LocationFormPage() {
    const {id} = useParams<{ id: string }>();
    const isEdit = Boolean(id);
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const backUrl = searchParams.toString() ? `/locations?${searchParams.toString()}` : '/locations';

    const [code, setCode] = useState('');
    const [type, setType] = useState<LocationType>('BULK');
    const [width, setWidth] = useState('');
    const [depth, setDepth] = useState('');
    const [height, setHeight] = useState('');
    const [maxWeight, setMaxWeight] = useState('');
    const [coordX, setCoordX] = useState('');
    const [coordY, setCoordY] = useState('');
    const [description, setDescription] = useState('');
    const [isActive, setIsActive] = useState(true);
    const [initialIsActive, setInitialIsActive] = useState(true);

    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isEdit && id) {
            setLoading(true);
            locationService
                .getById(Number(id))
                .then((loc) => {
                    setCode(loc.code);
                    setType(loc.type);
                    setWidth(loc.width != null ? String(loc.width) : '');
                    setDepth(loc.depth != null ? String(loc.depth) : '');
                    setHeight(loc.height != null ? String(loc.height) : '');
                    setMaxWeight(loc.maxWeight != null ? String(loc.maxWeight) : '');
                    setCoordX(loc.coordX != null ? String(loc.coordX) : '');
                    setCoordY(loc.coordY != null ? String(loc.coordY) : '');
                    setDescription(loc.description || '');
                    setIsActive(loc.isActive);
                    setInitialIsActive(loc.isActive);
                })
                .catch(() => setErrorMessage('Локация не найдена'))
                .finally(() => setLoading(false));
        }
    }, [id, isEdit]);

    const toNullableNumber = (val: string): number | null => {
        if (val.trim() === '') return null;
        const parsed = Number(val);
        return Number.isNaN(parsed) ? null : parsed;
    };

    const handleSubmit = async (e: SyntheticEvent) => {
        e.preventDefault();
        setErrorMessage(null);
        setLoading(true);

        const payload: LocationRequest = {
            code: code.trim(),
            type,
            width: toNullableNumber(width),
            depth: toNullableNumber(depth),
            height: toNullableNumber(height),
            maxWeight: toNullableNumber(maxWeight),
            coordX: toNullableNumber(coordX),
            coordY: toNullableNumber(coordY),
            description: description.trim(),
        };

        try {
            if (isEdit && id) {
                const locationId = Number(id);
                await locationService.update(locationId, payload);

                if (isActive !== initialIsActive) {
                    if (isActive) {
                        await locationService.activate(locationId);
                    } else {
                        await locationService.deactivate(locationId);
                    }
                }
            } else {
                const created = await locationService.create(payload);
                if (!isActive) {
                    await locationService.deactivate(created.id);
                }
            }
            navigate(backUrl);
        } catch (err) {
            setErrorMessage(getErrorMessage(err, 'Ошибка при сохранении локации'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{maxWidth: '700px'}}>
            <div className="card card-custom p-4">
                <h1 className="text-center mb-4">
                    <i className={`bi ${isEdit ? 'bi-pencil-square' : 'bi-plus-circle'} me-2`}></i>
                    {isEdit ? 'Редактировать локацию' : 'Создать локацию'}
                </h1>

                {errorMessage && (
                    <div className="alert alert-danger alert-dismissible fade show" role="alert">
                        <i className="bi bi-exclamation-triangle me-1"></i>
                        {errorMessage}
                        <button
                            type="button"
                            className="btn-close"
                            onClick={() => setErrorMessage(null)}
                            aria-label="Закрыть"
                        ></button>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-3">
                        <label className="form-label" htmlFor="code">
                            <i className="bi bi-upc-scan me-1"></i> Код
                        </label>
                        <input
                            type="text"
                            id="code"
                            className="form-control"
                            value={code}
                            onChange={(e) => setCode(e.target.value)}
                            maxLength={100}
                            required
                            disabled={loading}
                            aria-label="Код локации"
                        />
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="type">
                            <i className="bi bi-grid-3x3-gap-fill me-1"></i> Тип локации
                        </label>
                        <select
                            id="type"
                            className="form-select"
                            value={type}
                            onChange={(e) => setType(e.target.value as LocationType)}
                            disabled={loading}
                            aria-label="Тип локации"
                        >
                            {LOCATION_TYPES.map((t) => (
                                <option key={t} value={t}>
                                    {LOCATION_TYPE_LABELS[t]}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="row">
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="width">
                                <i className="bi bi-aspect-ratio me-1"></i> Ширина
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="width"
                                className="form-control"
                                value={width}
                                onChange={(e) => setWidth(e.target.value)}
                                disabled={loading}
                                aria-label="Ширина локации"
                            />
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="depth">
                                <i className="bi bi-aspect-ratio me-1"></i> Глубина
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="depth"
                                className="form-control"
                                value={depth}
                                onChange={(e) => setDepth(e.target.value)}
                                disabled={loading}
                                aria-label="Глубина локации"
                            />
                        </div>
                        <div className="col-md-4 mb-3">
                            <label className="form-label" htmlFor="height">
                                <i className="bi bi-aspect-ratio me-1"></i> Высота
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0.01"
                                id="height"
                                className="form-control"
                                value={height}
                                onChange={(e) => setHeight(e.target.value)}
                                disabled={loading}
                                aria-label="Высота локации"
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="maxWeight">
                            <i className="bi bi-handbag-fill me-1"></i> Макс. вес (кг)
                        </label>
                        <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            id="maxWeight"
                            className="form-control"
                            value={maxWeight}
                            onChange={(e) => setMaxWeight(e.target.value)}
                            disabled={loading}
                            aria-label="Максимальный вес в килограммах"
                        />
                    </div>
                    <div className="row">
                        <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="coordX">
                                <i className="bi bi-geo-alt me-1"></i> Координата X
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                id="coordX"
                                className="form-control"
                                value={coordX}
                                onChange={(e) => setCoordX(e.target.value)}
                                disabled={loading}
                                aria-label="Координата X на складе"
                            />
                        </div>
                        <div className="col-md-6 mb-3">
                            <label className="form-label" htmlFor="coordY">
                                <i className="bi bi-geo-alt me-1"></i> Координата Y
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                id="coordY"
                                className="form-control"
                                value={coordY}
                                onChange={(e) => setCoordY(e.target.value)}
                                disabled={loading}
                                aria-label="Координата Y на складе"
                            />
                        </div>
                    </div>

                    <div className="mb-3">
                        <label className="form-label" htmlFor="description">
                            <i className="bi bi-file-text me-1"></i> Описание
                        </label>
                        <textarea
                            id="description"
                            className="form-control"
                            rows={2}
                            maxLength={500}
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            disabled={loading}
                            aria-label="Описание локации"
                        ></textarea>
                    </div>

                    <div className="mb-3 form-check">
                        <input
                            type="checkbox"
                            className="form-check-input"
                            id="isActive"
                            checked={isActive}
                            onChange={(e) => setIsActive(e.target.checked)}
                            disabled={loading}
                        />
                        <label className="form-check-label" htmlFor="isActive">
                            Используется
                        </label>
                    </div>

                    <div className="d-flex gap-2 mb-3">
                        <button type="submit" className="btn btn-primary flex-fill" disabled={loading}>
                            <i className="bi bi-check-lg me-1"></i> Сохранить
                        </button>
                        <Link to={backUrl} className="btn btn-outline-secondary flex-fill">
                            <i className="bi bi-x-lg me-1"></i> Отмена
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
}

