import {
    Zap,
    UserPlus,
    RefreshCcw,
    Mail,
    Bell,
    CheckSquare,
    Tag,
    MessageSquare,
    ClipboardList,
    Database,
    Webhook,
    Clock,
    Smartphone,
    Save,
    Infinity,
    FormInput,
    ExternalLink,
    type LucideIcon
} from "lucide-react";

export const triggerIconMap: Record<string, LucideIcon> = {
    // Triggers
    new_lead_created: UserPlus,
    lead_status_changed: RefreshCcw,
    transition: Zap,

    // Actions
    send_email: Mail,
    send_notification: Bell,
    create_task: CheckSquare,
    add_tag: Tag,
    add_note: MessageSquare,
    update_lead: ClipboardList,
    field_mappings: Database,
    call_webhook: Webhook,
    webhook: Webhook,
    delay_action: Clock,
    send_sms: Smartphone,
    save_external_leads: Save,

    // Services/Integrations
    hubspot: Infinity,
    google_form: FormInput,
    external_form: ExternalLink,

};

interface TriggerIconProps {
    triggerKey: string;
    className?: string;
}

export const TriggerIcon = ({ triggerKey, className = "w-10 h-10" }: TriggerIconProps) => {
    const Icon = triggerIconMap[triggerKey] || Zap;
    return <Icon className={className} />;
};

export default TriggerIcon;
