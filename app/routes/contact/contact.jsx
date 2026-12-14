import { Button } from '~/components/button';
import { DecoderText } from '~/components/decoder-text';
import { Divider } from '~/components/divider';
import { Footer } from '~/components/footer';
import { Heading } from '~/components/heading';
import { Icon } from '~/components/icon';
import { Input } from '~/components/input';
import { Link } from '~/components/link';
import { Section } from '~/components/section';
import { Text } from '~/components/text';
import { tokens } from '~/components/theme-provider/theme';
import { Transition } from '~/components/transition';
import { useFormInput } from '~/hooks';
import { useRef } from 'react';
import { cssProps, msToNum, numToMs } from '~/utils/style';
import { pageMeta } from '~/utils/meta';
import { Form, useActionData, useNavigation } from '@remix-run/react';
import { json } from '@remix-run/cloudflare';
import { postToApi } from '~/utils/api';
import { getSocialLinks } from '~/layouts/navbar/nav-data';
import { useSiteConfig } from '~/components/site-config-provider';
import { getWhatsAppUrl } from '~/utils/whatsapp';
import styles from './contact.module.css';

export const meta = () => pageMeta('/contact');

const MAX_EMAIL_LENGTH = 512;
const MAX_MESSAGE_LENGTH = 4096;
const EMAIL_PATTERN = /(.+)@(.+){2,}\.(.+){2,}/;

export async function clientAction({ request }) {
  const formData = await request.formData();
  const isBot = String(formData.get('name'));
  const email = String(formData.get('email'));
  const message = String(formData.get('message'));
  const errors = {};

  if (isBot) return json({ success: true });

  if (!email || !EMAIL_PATTERN.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!message) {
    errors.message = 'Please enter a message.';
  }

  if (email.length > MAX_EMAIL_LENGTH) {
    errors.email = `Email address must be shorter than ${MAX_EMAIL_LENGTH} characters.`;
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    errors.message = `Message must be shorter than ${MAX_MESSAGE_LENGTH} characters.`;
  }

  if (Object.keys(errors).length > 0) {
    return json({ errors });
  }

  try {
    await postToApi('/contact', { email, message });
  } catch (err) {
    console.error('Failed to submit contact message:', err);
    return json({
      errors: {
        message: 'Something went wrong. Please try again or email us directly.',
      },
    });
  }

  return json({ success: true });
}

export const Contact = () => {
  const siteConfig = useSiteConfig();
  const socialLinks = getSocialLinks(siteConfig);
  const whatsappUrl = getWhatsAppUrl({
    name: siteConfig.name,
    whatsapp: siteConfig.whatsapp,
    phone: siteConfig.phone,
  });
  const errorRef = useRef();
  const email = useFormInput('');
  const message = useFormInput('');
  const initDelay = tokens.base.durationS;
  const actionData = useActionData();
  const { state } = useNavigation();
  const sending = state === 'submitting';

  const success = Boolean(actionData?.success);

  return (
    <Section className={styles.contact} data-success={success || undefined}>
      <Transition unmount in={!success} timeout={msToNum(tokens.base.durationL)}>
        {({ status, nodeRef }) => (
          <div className={styles.wrapper} ref={nodeRef} data-status={status}>
            <aside className={styles.info}>
              <Text size="l" as="p">
                <Link href={`mailto:${siteConfig.email}`}>{siteConfig.email}</Link>
              </Text>
              {siteConfig.phone && (
                <Text size="l" as="p">
                  <Link href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}>
                    {siteConfig.phone}
                  </Link>
                </Text>
              )}
              <Text size="s" as="p">
                {siteConfig.location}
              </Text>
              {whatsappUrl && (
                <Button secondary className={styles.whatsapp} href={whatsappUrl} icon="send">
                  WhatsApp
                </Button>
              )}
              <div className={styles.social}>
                {socialLinks.map(({ label, url }) => (
                  <Link key={label} href={url}>
                    {label}
                  </Link>
                ))}
              </div>
              <Text size="s" as="p" className={styles.quoteLink}>
                Need a detailed estimate? <Link href="/quote">Request a quote</Link>
              </Text>
            </aside>
            <Form unstable_viewTransition className={styles.form} method="post">
              <Heading
                className={styles.title}
                data-status={status}
                level={3}
                as="h1"
                style={getDelay(tokens.base.durationXS, initDelay, 0.3)}
              >
                <DecoderText text="Contact us" start={status !== 'exited'} delay={300} />
              </Heading>
              <Divider
                className={styles.divider}
                data-status={status}
                style={getDelay(tokens.base.durationXS, initDelay, 0.4)}
              />
              {/* Hidden honeypot field to identify bots */}
              <Input
                className={styles.botkiller}
                label="Name"
                name="name"
                maxLength={MAX_EMAIL_LENGTH}
                tabIndex={-1}
                autoComplete="off"
              />
              <Input
                required
                className={styles.input}
                data-status={status}
                style={getDelay(tokens.base.durationXS, initDelay)}
                autoComplete="email"
                label="Your email"
                type="email"
                name="email"
                maxLength={MAX_EMAIL_LENGTH}
                {...email}
              />
              <Input
                required
                multiline
                className={styles.input}
                data-status={status}
                style={getDelay(tokens.base.durationS, initDelay)}
                autoComplete="off"
                label="Message"
                name="message"
                maxLength={MAX_MESSAGE_LENGTH}
                {...message}
              />
              <Transition
                unmount
                in={!sending && actionData?.errors}
                timeout={msToNum(tokens.base.durationM)}
              >
                {({ status: errorStatus, nodeRef: errorNodeRef }) => (
                  <div
                    className={styles.formError}
                    ref={errorNodeRef}
                    data-status={errorStatus}
                    style={cssProps({
                      height: errorStatus ? errorRef.current?.offsetHeight : 0,
                    })}
                  >
                    <div className={styles.formErrorContent} ref={errorRef}>
                      <div className={styles.formErrorMessage}>
                        <Icon className={styles.formErrorIcon} icon="error" />
                        {[actionData?.errors?.email, actionData?.errors?.message]
                          .filter(Boolean)
                          .join(' · ')}
                      </div>
                    </div>
                  </div>
                )}
              </Transition>
              <Button
                className={styles.button}
                data-status={status}
                data-sending={sending}
                style={getDelay(tokens.base.durationM, initDelay)}
                disabled={sending}
                loading={sending}
                loadingText="Sending..."
                icon="send"
                type="submit"
              >
                Send message
              </Button>
            </Form>
          </div>
        )}
      </Transition>
      <Transition unmount in={success} timeout={msToNum(tokens.base.durationL)}>
        {({ status, nodeRef }) => (
          <div className={styles.complete} aria-live="polite" ref={nodeRef} data-status={status}>
            <Heading level={3} as="h3" className={styles.completeTitle} data-status={status}>
              Message Sent
            </Heading>
            <Text
              size="l"
              as="p"
              className={styles.completeText}
              data-status={status}
              style={getDelay(tokens.base.durationXS)}
            >
              We will get back to you within 48 hours.
            </Text>
            <div className={styles.completeMeta} data-status={status}>
              <Text size="s" as="p">
                <Link href={`mailto:${siteConfig.email}`}>{siteConfig.email}</Link>
              </Text>
              {siteConfig.phone && (
                <Text size="s" as="p">
                  <Link href={`tel:${siteConfig.phone.replace(/\s+/g, '')}`}>
                    {siteConfig.phone}
                  </Link>
                </Text>
              )}
            </div>
            <Button
              secondary
              iconHoverShift
              className={styles.completeButton}
              data-status={status}
              style={getDelay(tokens.base.durationM)}
              href="/"
              icon="chevron-right"
            >
              Back to homepage
            </Button>
          </div>
        )}
      </Transition>
      <Footer className={styles.footer} />
    </Section>
  );
};

function getDelay(delayMs, offset = numToMs(0), multiplier = 1) {
  const numDelay = msToNum(delayMs) * multiplier;
  return cssProps({ delay: numToMs((msToNum(offset) + numDelay).toFixed(0)) });
}
