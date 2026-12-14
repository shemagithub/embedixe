import { useId, useRef, useState } from 'react';
import { Icon } from '~/components/icon';
import { tokens } from '~/components/theme-provider/theme';
import { Transition } from '~/components/transition';
import { classes, cssProps, msToNum } from '~/utils/style';
import { TextArea } from './text-area';
import styles from './input.module.css';

export const Input = ({
  id,
  label,
  value,
  multiline,
  className,
  style,
  error,
  onBlur,
  onInvalid,
  autoComplete,
  required,
  maxLength,
  type = 'text',
  onChange,
  name,
  min,
  max,
  step,
  'data-status': dataStatus,
  ...rest
}) => {
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const generatedId = useId();
  const errorRef = useRef();
  const inputId = id || `${generatedId}input`;
  const labelId = `${inputId}-label`;
  const errorId = `${inputId}-error`;
  const isPassword = type === 'password';
  const isDate = type === 'date';
  const InputElement = multiline ? TextArea : 'input';
  const inputType = isPassword ? (passwordVisible ? 'text' : 'password') : type;
  const hasValue = value !== undefined && value !== null && String(value).length > 0;
  // Native date inputs always show a browser placeholder, so keep the label floated.
  const labelRaised = focused || hasValue || isDate;

  const handleBlur = event => {
    setFocused(false);

    if (onBlur) {
      onBlur(event);
    }
  };

  const handleChange = event => {
    onChange?.(event);
  };

  return (
    <div
      className={classes(styles.container, className)}
      data-error={!!error}
      data-password={isPassword ? 'true' : undefined}
      data-type={type}
      data-status={dataStatus}
      data-raised={labelRaised ? 'true' : undefined}
      style={style}
    >
      <div className={styles.content}>
        <label
          className={styles.label}
          data-focused={focused ? 'true' : undefined}
          data-filled={hasValue || isDate ? 'true' : undefined}
          id={labelId}
          htmlFor={inputId}
        >
          {label}
        </label>
        <InputElement
          {...rest}
          className={styles.input}
          id={inputId}
          aria-labelledby={labelId}
          aria-describedby={error ? errorId : undefined}
          onFocus={() => setFocused(true)}
          onBlur={handleBlur}
          onInvalid={onInvalid}
          value={value ?? ''}
          onChange={handleChange}
          autoComplete={autoComplete}
          required={required}
          maxLength={maxLength}
          type={inputType}
          name={name}
          min={min}
          max={max}
          step={step}
          placeholder=" "
          data-empty={isDate && !hasValue ? 'true' : undefined}
        />
        {isPassword ? (
          <button
            type="button"
            className={styles.passwordToggle}
            onClick={() => setPasswordVisible(visible => !visible)}
            aria-label={passwordVisible ? 'Hide password' : 'Show password'}
            aria-pressed={passwordVisible}
            title={passwordVisible ? 'Hide password' : 'Show password'}
          >
            <Icon icon={passwordVisible ? 'eye-off' : 'eye'} size={20} />
          </button>
        ) : null}
        <div className={styles.underline} data-focused={focused ? 'true' : undefined} />
      </div>
      <Transition unmount in={error} timeout={msToNum(tokens.base.durationM)}>
        {({ visible, nodeRef }) => (
          <div
            ref={nodeRef}
            className={styles.error}
            data-visible={visible}
            id={errorId}
            role="alert"
            style={cssProps({
              height: visible ? errorRef.current?.getBoundingClientRect().height : 0,
            })}
          >
            <div className={styles.errorMessage} ref={errorRef}>
              <Icon icon="error" />
              {error}
            </div>
          </div>
        )}
      </Transition>
    </div>
  );
};
