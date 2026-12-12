import utilities from '../../styles/utilities.scss';
import styles from './SaveBar.scss';
import type { SaveStatus } from '../OrderEditor/OrderEditor';
import type { DraftValidation } from '../../utils/validate-draft';

type Props = {
  totalPriceLabel: string;
  hasInvalidLines: boolean;
  isDirty: boolean;
  isSaving: boolean;
  validation: DraftValidation;
  saveStatus: SaveStatus;
  simulateFailure: boolean;
  onSimulateFailureChange: (value: boolean) => void;
  onSave: () => void;
  onDiscard: () => void;
};

function SaveBar({
  totalPriceLabel,
  hasInvalidLines,
  isDirty,
  isSaving,
  validation,
  saveStatus,
  simulateFailure,
  onSimulateFailureChange,
  onSave,
  onDiscard
}: Props) {
  const canSave = isDirty && validation.isValid && !isSaving;

  return (
    <section aria-label="Save order" className={styles.saveBar}>
      <p className={styles.total}>
        <strong>Total:</strong> <output aria-label="Order total">{totalPriceLabel}</output>
        {hasInvalidLines && <span className={styles.hint}> (lines with an invalid quantity are not counted)</span>}
      </p>

      <p className={`${styles.dirtyIndicator} ${isDirty ? styles.statusDirty : styles.statusSaved}`} role="status">
        {isDirty ? 'You have unsaved changes.' : 'All changes saved.'}
      </p>

      {validation.orderError && <p className={utilities.fieldError}>{validation.orderError}</p>}
      {!validation.orderError && !validation.isValid && (
        <p className={utilities.fieldError}>Fix the highlighted quantities before saving.</p>
      )}

      <div className={styles.actions}>
        <label className={styles.simulate}>
          <input
            type="checkbox"
            checked={simulateFailure}
            disabled={isSaving}
            onChange={(event) => onSimulateFailureChange(event.target.checked)}
          />
          Simulate save failure
        </label>
        <button type="button" onClick={onDiscard} disabled={!isDirty || isSaving}>
          Discard changes
        </button>
        <button type="button" className={styles.primary} onClick={onSave} disabled={!canSave} aria-busy={isSaving}>
          {isSaving ? 'Saving…' : 'Save order'}
        </button>
      </div>

      <div aria-live="polite">
        {saveStatus && (
          <p
            className={saveStatus.type === 'success' ? styles.success : utilities.errorBox}
            role={saveStatus.type === 'error' ? 'alert' : undefined}
          >
            {saveStatus.message}
          </p>
        )}
      </div>
    </section>
  );
}

export default SaveBar;
