import { useEffect, useState, type SyntheticEvent } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { locationService } from '../../services/locationService';
import {
  LOCATION_TYPE_LABELS,
  type LocationRequest,
  type LocationType,
} from '../../types/location';
import { getErrorMessage } from '../../utils/errorUtils.ts';

const LOCATION_TYPES: LocationType[] = ['RECEIVING', 'BULK', 'PICKING', 'DISPATCH'];

export function LocationFormPage() {
  const { id } = useParams<{ id: string }>();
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
        await locationService.replace(locationId, payload);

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
    <div className="container py-3" style={{ maxWidth: '760px' }}>
      <div className="card card-custom p-4">
        <div className="pb-3 mb-4 border-bottom">
          <h1 className="h4 mb-0 fw-bold text-dark">
            {isEdit ? 'Редактирование локации' : 'Новая локация'}
          </h1>
          {isEdit && code && <div className="text-muted small mt-2">Код: {code}</div>}
        </div>

        {errorMessage && (
          <div className="alert alert-danger alert-dismissible fade show mb-4" role="alert">
            <i className="bi bi-exclamation-triangle me-2"></i>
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
          <div className="row g-3 mb-3">
            <div className="col-12 col-md-5">
              <label className="form-label fw-medium" htmlFor="code">
                Код локации <span className="text-danger">*</span>
              </label>
              <input
                type="text"
                id="code"
                className="form-control"
                placeholder="Например, BULK-01"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                maxLength={100}
                required
                disabled={loading}
              />
            </div>

            <div className="col-12 col-md-7">
              <label className="form-label fw-medium" htmlFor="type">
                Тип локации <span className="text-danger">*</span>
              </label>
              <select
                id="type"
                className="form-select"
                value={type}
                onChange={(e) => setType(e.target.value as LocationType)}
                disabled={loading}
              >
                {LOCATION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {LOCATION_TYPE_LABELS[t]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="maxWeight">
                Макс. вес
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="maxWeight"
                  className="form-control"
                  placeholder="0"
                  value={maxWeight}
                  onChange={(e) => setMaxWeight(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">кг</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="width">
                Ширина
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="width"
                  className="form-control"
                  placeholder="0"
                  value={width}
                  onChange={(e) => setWidth(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="depth">
                Глубина
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="depth"
                  className="form-control"
                  placeholder="0"
                  value={depth}
                  onChange={(e) => setDepth(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>

            <div className="col-6 col-md-3">
              <label className="form-label fw-medium" htmlFor="height">
                Высота
              </label>
              <div className="input-group">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  id="height"
                  className="form-control"
                  placeholder="0"
                  value={height}
                  onChange={(e) => setHeight(e.target.value)}
                  disabled={loading}
                />
                <span className="input-group-text bg-light text-muted">см</span>
              </div>
            </div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <label className="form-label fw-medium" htmlFor="coordX">
                Координата X
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                id="coordX"
                className="form-control"
                placeholder="0.00"
                value={coordX}
                onChange={(e) => setCoordX(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="col-6">
              <label className="form-label fw-medium" htmlFor="coordY">
                Координата Y
              </label>
              <input
                type="number"
                step="0.01"
                min="0"
                id="coordY"
                className="form-control"
                placeholder="0.00"
                value={coordY}
                onChange={(e) => setCoordY(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className={isEdit ? 'mb-3' : 'mb-4 pb-4 border-bottom'}>
            <label className="form-label fw-medium" htmlFor="description">
              Описание
            </label>
            <textarea
              id="description"
              className="form-control"
              rows={2}
              maxLength={500}
              placeholder="Зона стеллажа, особенности доступа..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
            ></textarea>
          </div>

          {isEdit && (
            <div className="mb-4 pb-4 border-bottom">
              <div className="form-check form-switch">
                <input
                  type="checkbox"
                  className="form-check-input"
                  role="switch"
                  id="isActive"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  disabled={loading}
                />
                <label className="form-check-label fw-medium text-dark" htmlFor="isActive">
                  Локация используется
                </label>
              </div>
            </div>
          )}

          <div className="d-flex flex-wrap align-items-stretch justify-content-end gap-2">
            <Link
              to={backUrl}
              className="btn btn-outline-secondary d-inline-flex align-items-center justify-content-center gap-2"
              style={{ width: '150px' }}
            >
              <i className="bi bi-x-circle"></i>
              <span>Отмена</span>
            </Link>
            <button
              type="submit"
              className="btn btn-outline-success d-inline-flex align-items-center justify-content-center gap-2"
              style={{ width: '150px' }}
              disabled={loading}
            >
              <i className="bi bi-check-circle"></i>
              <span>{isEdit ? 'Сохранить' : 'Создать'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
