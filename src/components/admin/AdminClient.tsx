'use client';

import React, { useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { appToast } from '@/components/ui/toast';
import { validateTestUpload } from '@/lib/test-validation';
import { validateWritingContent } from '@/lib/writing-content';
import { validateSpeakingContent } from '@/lib/speaking-content';
import {
  CreditCard,
  FileUp,
  CheckCircle2,
  Loader2,
  AlertTriangle,
  Upload,
  Code2,
  RefreshCw,
} from 'lucide-react';

export interface PaymentRequestItem {
  id: string;
  user_id: string;
  plan_requested: string;
  amount_bdt: number;
  payment_method: string;
  sender_phone: string;
  trx_id: string;
  status: string;
  created_at: string;
  user_email?: string;
  user_name?: string;
}

interface RawPaymentRow {
  id: string;
  user_id: string;
  plan_requested: string;
  amount_bdt: number;
  payment_method: string;
  sender_phone: string;
  trx_id: string;
  status: string;
  created_at: string;
  profiles?:
    | { email?: string | null; full_name?: string | null }
    | Array<{ email?: string | null; full_name?: string | null }>
    | null;
}

// A small example of the grouped format: one passage with True/False/Not
// Given statements and a notes-completion task whose gaps are {{n}}.
const SAMPLE_CONTENT_JSON = JSON.stringify(
  {
    sections: [
      {
        sectionNumber: 1,
        title: 'The Story of Civil Engineering',
        passageHtml:
          '<p>The history of civil engineering dates back thousands of years. The Romans built aqueducts that carried water over long distances...</p>',
        questionGroups: [
          {
            category: 'TFNG',
            questions: [
              {
                questionNumber: 1,
                promptText: 'Civil engineering began during the Industrial Revolution.',
                correctAnswers: ['FALSE'],
                explanation: 'Paragraph 1: civil engineering "dates back thousands of years".',
              },
            ],
          },
          {
            category: 'NOTE_COMPLETION',
            wordLimit: { words: 1, number: true },
            layout: {
              kind: 'notes',
              title: 'Roman engineering',
              lines: [{ text: 'built {{2}} to carry water over long distances', indent: 1 }],
            },
            questions: [
              {
                questionNumber: 2,
                promptText: '',
                correctAnswers: ['aqueducts'],
                explanation: 'Paragraph 1: "The Romans built aqueducts that carried water".',
              },
            ],
          },
        ],
      },
    ],
  },
  null,
  2
);

const CATEGORY_LABELS: Record<'full_mock' | 'cambridge_companion', string> = {
  full_mock: 'Full Mock Test',
  cambridge_companion: 'Cambridge Companion',
};

const MODULE_LABELS: Record<'reading' | 'listening' | 'writing' | 'speaking', string> = {
  reading: 'Reading',
  listening: 'Listening',
  writing: 'Writing',
  speaking: 'Speaking',
};

function extractProfileFields(profiles: RawPaymentRow['profiles']): {
  email?: string | null;
  full_name?: string | null;
} {
  if (!profiles) return {};
  if (Array.isArray(profiles)) return profiles[0] ?? {};
  return profiles;
}

async function queryPendingPayments(): Promise<PaymentRequestItem[]> {
  const supabase = createClient();

  const { data, error } = await supabase
    .from('payment_requests')
    .select(
      `
      id,
      user_id,
      plan_requested,
      amount_bdt,
      payment_method,
      sender_phone,
      trx_id,
      status,
      created_at,
      profiles (
        email,
        full_name
      )
    `
    )
    .eq('status', 'pending')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) {
    throw new Error(error.message);
  }

  const rows = (data ?? []) as RawPaymentRow[];
  const missingUserIds = rows
    .filter((r) => !extractProfileFields(r.profiles).email)
    .map((r) => r.user_id);

  const profileMap: Record<string, { email: string; full_name: string }> = {};
  if (missingUserIds.length > 0) {
    const { data: profs } = await supabase
      .from('profiles')
      .select('id, email, full_name')
      .in('id', Array.from(new Set(missingUserIds)));

    if (profs) {
      profs.forEach((p) => {
        profileMap[p.id] = { email: p.email, full_name: p.full_name || '' };
      });
    }
  }

  return rows.map((row) => {
    const joined = extractProfileFields(row.profiles);
    const email = joined.email || profileMap[row.user_id]?.email || 'N/A';
    const name = joined.full_name || profileMap[row.user_id]?.full_name || '';
    return {
      id: row.id,
      user_id: row.user_id,
      plan_requested: row.plan_requested,
      amount_bdt: row.amount_bdt,
      payment_method: row.payment_method,
      sender_phone: row.sender_phone,
      trx_id: row.trx_id,
      status: row.status,
      created_at: row.created_at,
      user_email: email,
      user_name: name,
    };
  });
}

export function AdminClient({
  initialPayments,
}: {
  initialPayments: PaymentRequestItem[];
}) {
  const [activeTab, setActiveTab] = useState<'payments' | 'test-uploader'>('payments');

  const [payments, setPayments] = useState<PaymentRequestItem[]>(initialPayments);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const [testTitle, setTestTitle] = useState('');
  const [testCategory, setTestCategory] = useState<'full_mock' | 'cambridge_companion'>('full_mock');
  const [moduleType, setModuleType] = useState<'reading' | 'listening' | 'writing' | 'speaking'>('reading');
  const [isPremium, setIsPremium] = useState(true);
  const [answerKeyVerified, setAnswerKeyVerified] = useState(false);
  const [audioUrl, setAudioUrl] = useState('');
  const [contentJson, setContentJson] = useState('');
  const [answerKeyJson, setAnswerKeyJson] = useState('');
  const [readingVariant, setReadingVariant] = useState<'academic' | 'general_training'>('academic');
  const [jsonValidationResult, setJsonValidationResult] = useState<{
    valid: boolean;
    message: string;
    errors?: string[];
    warnings?: string[];
  } | null>(null);
  const [uploadingTest, setUploadingTest] = useState(false);

  const fetchPendingPayments = async () => {
    try {
      setLoadingPayments(true);
      const items = await queryPendingPayments();
      setPayments(items);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load pending payments.';
      appToast.error('Refresh failed', message);
    } finally {
      setLoadingPayments(false);
    }
  };

  const handleApprove = async (req: PaymentRequestItem) => {
    try {
      setActionInProgress(req.id);
      setStatusMessage(null);

      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId: req.id, action: 'approve' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to approve payment');

      const msg = `Approved payment for ${req.user_email}. ${data.message || ''}`.trim();
      setStatusMessage({ type: 'success', text: msg });
      appToast.success('Payment approved', msg);
      setPayments((prev) => prev.filter((p) => p.id !== req.id));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to approve payment';
      setStatusMessage({ type: 'error', text: `Approval failed: ${message}` });
      appToast.error('Approval failed', message);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleReject = async (req: PaymentRequestItem) => {
    try {
      setActionInProgress(req.id);
      setStatusMessage(null);

      const res = await fetch('/api/admin/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentId: req.id, action: 'reject' }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to reject payment');

      const msg = data.message || `Rejected payment request TrxID: ${req.trx_id}.`;
      setStatusMessage({ type: 'success', text: msg });
      appToast.info('Payment rejected', msg);
      setPayments((prev) => prev.filter((p) => p.id !== req.id));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to reject payment';
      setStatusMessage({ type: 'error', text: `Rejection failed: ${message}` });
      appToast.error('Rejection failed', message);
    } finally {
      setActionInProgress(null);
    }
  };

  const handleValidateJson = () => {
    setJsonValidationResult(null);
    if (!contentJson.trim()) {
      setJsonValidationResult({ valid: false, message: 'Content JSON cannot be empty.' });
      return;
    }

    let parsedContent: unknown;
    let parsedKey: unknown = null;
    try {
      parsedContent = JSON.parse(contentJson);
      if (typeof parsedContent !== 'object' || parsedContent === null) {
        throw new Error('Content JSON must be an object or array.');
      }
      if (answerKeyJson.trim()) {
        parsedKey = JSON.parse(answerKeyJson);
        if (typeof parsedKey !== 'object' || parsedKey === null) {
          throw new Error('Answer Key JSON must be a valid JSON object.');
        }
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'Invalid JSON format.';
      setJsonValidationResult({ valid: false, message: `JSON Syntax Error: ${message}` });
      return;
    }

    if (moduleType !== 'reading' && moduleType !== 'listening') {
      const check = moduleType === 'writing' ? validateWritingContent(parsedContent) : validateSpeakingContent(parsedContent);
      setJsonValidationResult({
        valid: check.errors.length === 0,
        message:
          check.errors.length === 0
            ? 'Ready to upload.'
            : `${check.errors.length} problem${check.errors.length === 1 ? '' : 's'} to fix.`,
        errors: check.errors,
        warnings: check.warnings,
      });
      return;
    }

    // The same checks the server runs on upload.
    const report = validateTestUpload({
      moduleType,
      testCategory,
      content: Array.isArray(parsedContent)
        ? parsedContent
        : { ...(parsedContent as Record<string, unknown>), readingVariant },
      answerKey: parsedKey,
      audioUrl: moduleType === 'listening' ? audioUrl.trim() || null : undefined,
    });
    const summary = `${report.summary.questionCount} questions in ${report.summary.sectionCount} section${
      report.summary.sectionCount === 1 ? '' : 's'
    }${report.summary.passageWords.length ? ` · passage words ${report.summary.passageWords.join(' / ')}` : ''}.`;
    setJsonValidationResult({
      valid: report.errors.length === 0,
      message:
        report.errors.length === 0
          ? `Ready to upload: ${summary}`
          : `${report.errors.length} problem${report.errors.length === 1 ? '' : 's'} to fix: ${summary}`,
      errors: report.errors,
      warnings: report.warnings,
    });
  };

  const handleUploadTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testTitle.trim()) {
      appToast.warning('Missing title', 'Test title is required before uploading.');
      return;
    }

    let parsedContent: unknown = null;
    let parsedAnswerKey: unknown = null;

    try {
      parsedContent = JSON.parse(contentJson);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Syntax error';
      appToast.error('Invalid Content JSON', message);
      return;
    }

    if (answerKeyJson.trim()) {
      try {
        parsedAnswerKey = JSON.parse(answerKeyJson);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Syntax error';
        appToast.error('Invalid Answer Key JSON', message);
        return;
      }
    }

    try {
      setUploadingTest(true);

      const res = await fetch('/api/admin/tests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: testTitle.trim(),
          test_category: testCategory,
          module_type: moduleType,
          is_premium: isPremium,
          audio_url: audioUrl.trim() || null,
          content_json: parsedContent,
          answer_key_json: parsedAnswerKey,
          answer_key_verified: testCategory === 'cambridge_companion' && answerKeyVerified,
          reading_variant: moduleType === 'reading' ? readingVariant : undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        if (Array.isArray(data.errors)) {
          setJsonValidationResult({
            valid: false,
            message: data.error || 'The test has problems to fix.',
            errors: data.errors,
            warnings: Array.isArray(data.warnings) ? data.warnings : [],
          });
        }
        throw new Error(data.error || 'Failed to upload test');
      }

      appToast.success(
        'Test uploaded successfully',
        data?.id ? `Test ID: ${data.id}` : 'The test is now live in the database.'
      );
      if (Array.isArray(data.warnings) && data.warnings.length > 0) {
        appToast.warning(
          `Uploaded with ${data.warnings.length} warning${data.warnings.length === 1 ? '' : 's'}`,
          'Select "Check content" before the next upload to see them.'
        );
      }
      setTestTitle('');
      setContentJson('');
      setAnswerKeyJson('');
      setAudioUrl('');
      setAnswerKeyVerified(false);
      setReadingVariant('academic');
      setJsonValidationResult(null);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to upload test.';
      appToast.error('Upload failed', message);
    } finally {
      setUploadingTest(false);
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <Tabs
        value={activeTab}
        onValueChange={(value) => setActiveTab(value as 'payments' | 'test-uploader')}
        className="space-y-6"
      >
        {/* Header */}
        <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="space-y-1.5">
            <Badge variant="outline" className="font-mono uppercase tracking-wider text-[11px]">
              Admin Portal
            </Badge>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              System Administration
            </h1>
            <p className="text-xs text-muted-foreground">
              Verify manual bKash/Nagad transactions, upgrade student tiers, and publish exam packages.
            </p>
          </div>

          <TabsList className="grid w-full grid-cols-2 sm:w-auto">
            <TabsTrigger value="payments" className="gap-1.5">
              <CreditCard className="h-3.5 w-3.5" />
              <span>Payments</span>
              <span className="font-mono tabular-nums text-[11px] opacity-70">
                {payments.length}
              </span>
            </TabsTrigger>
            <TabsTrigger value="test-uploader" className="gap-1.5">
              <FileUp className="h-3.5 w-3.5" />
              <span>Test Uploader</span>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Status Banner */}
        {statusMessage && (
          <Card
            className={
              statusMessage.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/5'
                : 'border-destructive/30 bg-destructive/5'
            }
          >
            <CardContent className="flex items-center gap-2.5 p-3.5 text-xs">
              {statusMessage.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
              )}
              <span className="text-foreground">{statusMessage.text}</span>
            </CardContent>
          </Card>
        )}

        {/* TAB 1: PAYMENTS */}
        <TabsContent value="payments">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border pb-4">
              <div>
                <CardTitle className="text-base">Pending bKash &amp; Nagad Payments</CardTitle>
                <CardDescription>
                  Approving automatically applies the subscription tier and validity expiry.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={fetchPendingPayments}
                disabled={loadingPayments}
                className="gap-1.5 shrink-0"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingPayments ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              {loadingPayments ? (
                <div className="flex h-48 items-center justify-center">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : payments.length === 0 ? (
                <div className="py-14 text-center space-y-2">
                  <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="text-sm font-medium text-foreground">All caught up</h3>
                  <p className="text-xs text-muted-foreground">
                    There are no pending bKash or Nagad payment requests right now.
                  </p>
                </div>
              ) : (
                <>
                  {/* Mobile List */}
                  <div className="divide-y divide-border md:hidden">
                    {payments.map((p) => {
                      const isProcessing = actionInProgress === p.id;
                      const formattedDate = new Date(p.created_at).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      });

                      return (
                        <div key={p.id} className="space-y-3 p-4">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="text-sm font-medium text-foreground">{p.user_email}</div>
                              {p.user_name && (
                                <div className="text-xs text-muted-foreground">{p.user_name}</div>
                              )}
                            </div>
                            <span className="font-mono tabular-nums text-sm font-semibold text-foreground">
                              ৳{p.amount_bdt}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <Badge variant="secondary">{p.plan_requested}</Badge>
                            <Badge
                              variant="outline"
                              className={`uppercase ${
                                p.payment_method === 'bkash'
                                  ? 'border-pink-500/30 text-pink-600 dark:text-pink-400'
                                  : 'border-orange-500/30 text-orange-600 dark:text-orange-400'
                              }`}
                            >
                              {p.payment_method}
                            </Badge>
                            <span className="font-mono text-muted-foreground">{p.sender_phone}</span>
                            <span className="font-mono font-semibold text-foreground">
                              TrxID: {p.trx_id}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-muted-foreground">{formattedDate}</span>
                            <div className="flex items-center gap-2">
                              <Button
                                type="button"
                                size="xs"
                                onClick={() => handleApprove(p)}
                                disabled={isProcessing}
                              >
                                {isProcessing ? 'Saving...' : 'Approve'}
                              </Button>
                              <Button
                                type="button"
                                size="xs"
                                variant="outline"
                                className="text-destructive hover:text-destructive"
                                onClick={() => handleReject(p)}
                                disabled={isProcessing}
                              >
                                Reject
                              </Button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden overflow-x-auto overscroll-x-contain md:block">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-border bg-surface font-mono text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
                          <th className="py-3 pl-5">User Email</th>
                          <th className="py-3">Plan</th>
                          <th className="py-3 text-center">Amount</th>
                          <th className="py-3 text-center">Method</th>
                          <th className="py-3">Sender Phone</th>
                          <th className="py-3">TrxID</th>
                          <th className="py-3">Submitted</th>
                          <th className="py-3 pr-5 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {payments.map((p) => {
                          const isProcessing = actionInProgress === p.id;
                          const formattedDate = new Date(p.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          });

                          return (
                            <tr key={p.id} className="hover:bg-surface/80 transition-colors">
                              <td className="py-3.5 pl-5">
                                <div className="font-medium text-foreground">{p.user_email}</div>
                                {p.user_name && (
                                  <div className="text-[11px] text-muted-foreground">{p.user_name}</div>
                                )}
                              </td>
                              <td className="py-3.5">
                                <Badge variant="secondary" className="font-mono text-[11px]">
                                  {p.plan_requested}
                                </Badge>
                              </td>
                              <td className="py-3.5 text-center font-mono tabular-nums font-semibold text-foreground">
                                ৳{p.amount_bdt}
                              </td>
                              <td className="py-3.5 text-center">
                                <Badge
                                  variant="outline"
                                  className={`uppercase text-[11px] ${
                                    p.payment_method === 'bkash'
                                      ? 'border-pink-500/30 text-pink-600 dark:text-pink-400'
                                      : 'border-orange-500/30 text-orange-600 dark:text-orange-400'
                                  }`}
                                >
                                  {p.payment_method}
                                </Badge>
                              </td>
                              <td className="py-3.5 font-mono tabular-nums text-muted-foreground">
                                {p.sender_phone}
                              </td>
                              <td className="py-3.5 font-mono font-semibold text-foreground">
                                {p.trx_id}
                              </td>
                              <td className="py-3.5 whitespace-nowrap text-muted-foreground">
                                {formattedDate}
                              </td>
                              <td className="py-3.5 pr-5 text-right whitespace-nowrap">
                                <div className="flex items-center justify-end gap-2">
                                  <Button
                                    type="button"
                                    size="xs"
                                    onClick={() => handleApprove(p)}
                                    disabled={isProcessing}
                                  >
                                    {isProcessing ? 'Saving...' : 'Approve'}
                                  </Button>
                                  <Button
                                    type="button"
                                    size="xs"
                                    variant="outline"
                                    className="text-destructive hover:text-destructive"
                                    onClick={() => handleReject(p)}
                                    disabled={isProcessing}
                                  >
                                    Reject
                                  </Button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* TAB 2: TEST UPLOADER */}
        <TabsContent value="test-uploader">
          <Card>
            <CardHeader className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <CardTitle className="text-base">Exam Content Uploader</CardTitle>
                <CardDescription>
                  Upload mock test payloads or Cambridge Companion answer keys directly to Supabase.
                </CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-fit gap-1.5"
                onClick={() => {
                  setContentJson(SAMPLE_CONTENT_JSON);
                  setTestTitle('Academic Reading Mock Test 1');
                  setModuleType('reading');
                  setTestCategory('full_mock');
                  setJsonValidationResult(null);
                }}
              >
                <Code2 className="h-3.5 w-3.5" />
                <span>Load Sample Template</span>
              </Button>
            </CardHeader>

            <CardContent className="pt-6">
              <form onSubmit={handleUploadTest} className="space-y-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-1.5 sm:col-span-2">
                    <label className="block text-xs font-medium text-foreground">
                      Test Title *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Cambridge 18 Test 2 (Reading)"
                      value={testTitle}
                      onChange={(e) => setTestTitle(e.target.value)}
                      className="h-9 w-full rounded-md border border-input bg-background px-3 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Test Category *
                    </label>
                    <Select
                      value={testCategory}
                      onValueChange={(value) => {
                        if (value) setTestCategory(value as 'full_mock' | 'cambridge_companion');
                      }}
                    >
                      <SelectTrigger className="w-full">
                        {CATEGORY_LABELS[testCategory]}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="full_mock">Full Mock Test</SelectItem>
                        <SelectItem value="cambridge_companion">Cambridge Companion</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-medium text-foreground">
                      Module Type *
                    </label>
                    <Select
                      value={moduleType}
                      onValueChange={(value) => {
                        if (value) {
                          setModuleType(value as 'reading' | 'listening' | 'writing' | 'speaking');
                        }
                      }}
                    >
                      <SelectTrigger className="w-full">
                        {MODULE_LABELS[moduleType]}
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="reading">Reading</SelectItem>
                        <SelectItem value="listening">Listening</SelectItem>
                        <SelectItem value="writing">Writing</SelectItem>
                        <SelectItem value="speaking">Speaking</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-3">
                  {moduleType === 'reading' ? (
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-foreground">
                        Reading Type
                      </label>
                      <Select
                        value={readingVariant}
                        onValueChange={(value) => {
                          if (value) setReadingVariant(value as 'academic' | 'general_training');
                        }}
                      >
                        <SelectTrigger className="w-full">
                          {readingVariant === 'general_training'
                            ? 'General Training (GT band table)'
                            : 'Academic (Academic band table)'}
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="academic">Academic (Academic band table)</SelectItem>
                          <SelectItem value="general_training">General Training (GT band table)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ) : (
                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block text-xs font-medium text-foreground">
                        Audio URL {moduleType === 'listening' ? '(required for Listening mocks)' : '(Listening only)'}
                      </label>
                      <input
                        type="url"
                        placeholder="https://r2.yourdomain.com/audio/mock1.mp3"
                        value={audioUrl}
                        onChange={(e) => setAudioUrl(e.target.value)}
                        className="h-9 w-full rounded-md border border-input bg-background px-3 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                      />
                      {moduleType === 'listening' && (
                        <p className="text-[11px] text-muted-foreground">
                          The host must allow downloads from this site (CORS) so the recording can load
                          fully before the test starts.
                        </p>
                      )}
                    </div>
                  )}

                  <div className="sm:pt-5">
                    <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                      <input
                        type="checkbox"
                        checked={isPremium}
                        onChange={(e) => setIsPremium(e.target.checked)}
                        className="h-4 w-4 rounded border-input accent-foreground"
                      />
                      <span>Require Pro Subscription</span>
                    </label>
                    {testCategory === 'cambridge_companion' && (
                      <label className="mt-2 flex cursor-pointer items-start gap-2 text-xs font-medium text-foreground">
                        <input
                          type="checkbox"
                          checked={answerKeyVerified}
                          onChange={(e) => setAnswerKeyVerified(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-input accent-foreground"
                        />
                        <span>
                          I checked every answer against the printed book. Unchecked keys are
                          stored but never used for grading.
                        </span>
                      </label>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-foreground">
                      content_json (Passages, Prompts &amp; Question Items) *
                    </label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Strict JSON
                    </span>
                  </div>
                  <textarea
                    required
                    rows={12}
                    value={contentJson}
                    onChange={(e) => setContentJson(e.target.value)}
                    placeholder='{ "sections": [ ... ] }'
                    className="w-full rounded-lg border border-input bg-surface p-3.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-foreground">
                      answer_key_json (Cambridge Companion key-only uploads)
                    </label>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      Leave empty for mocks: answers go in content_json
                    </span>
                  </div>
                  <textarea
                    rows={5}
                    value={answerKeyJson}
                    onChange={(e) => setAnswerKeyJson(e.target.value)}
                    placeholder='{ "1": { "category": "TFNG", "correctAnswers": ["FALSE"] } }'
                    className="w-full rounded-lg border border-input bg-surface p-3.5 font-mono text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                  />
                </div>

                {jsonValidationResult && (
                  <Card
                    className={
                      jsonValidationResult.valid
                        ? 'border-emerald-500/30 bg-emerald-500/5'
                        : 'border-destructive/30 bg-destructive/5'
                    }
                  >
                    <CardContent className="space-y-2 p-3 text-xs">
                      <div className="flex items-center gap-2">
                        {jsonValidationResult.valid ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        ) : (
                          <AlertTriangle className="h-4 w-4 shrink-0 text-destructive" />
                        )}
                        <span className="font-medium text-foreground">{jsonValidationResult.message}</span>
                      </div>
                      {jsonValidationResult.errors && jsonValidationResult.errors.length > 0 && (
                        <ul className="list-disc space-y-1 pl-6 text-destructive">
                          {jsonValidationResult.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      )}
                      {jsonValidationResult.warnings && jsonValidationResult.warnings.length > 0 && (
                        <div>
                          <p className="font-medium text-amber-700 dark:text-amber-400">
                            Warnings (upload allowed, but the test is less like the real exam):
                          </p>
                          <ul className="mt-1 list-disc space-y-1 pl-6 text-muted-foreground">
                            {jsonValidationResult.warnings.map((warn, idx) => (
                              <li key={idx}>{warn}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Button type="button" variant="outline" onClick={handleValidateJson}>
                    Check content
                  </Button>
                  <Button
                    type="submit"
                    loading={uploadingTest}
                    disabled={uploadingTest}
                    className="gap-1.5"
                  >
                    {!uploadingTest && <Upload className="h-3.5 w-3.5" />}
                    <span>{uploadingTest ? 'Uploading...' : 'Upload Test to Database'}</span>
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
