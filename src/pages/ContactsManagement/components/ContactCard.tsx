import React from 'react';
import {
  Card,
  CardContent,
} from '@/components/ui/Card';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/Badge';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/portalled-dropdown-menu';
import ClippedText from '@/components/common/ClippedText';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { getColorForValue, getUserTypeColor } from '@/utils/badge-colors';
import { cn, processTags } from '@/lib/utils';
import {
  Mail,
  Phone,
  Building,
  Calendar,
  Tag,
  MoreHorizontal,
  MessageSquare,
  Share2,
  Clock,
  Eye,
  Edit,
  Trash2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Contact } from '@/types/contact-types';
import { Button } from '@/components';
import { formatDate } from '@/utils/timeZoneUtils';


interface ContactCardProps {
  contact: Contact;
  onView: (contact: Contact) => void;
  onEdit: (contact: Contact) => void;
  onDelete: (contact: Contact) => void;
  openDropdownContactId: number | null;
  setOpenDropdownContactId: (id: number | null) => void;
}


export const ContactCard: React.FC<ContactCardProps> = ({
  contact,
  onView,
  onEdit,
  onDelete,
  openDropdownContactId,
  setOpenDropdownContactId
}) => {
  const { t } = useTranslation('modules');
  const nameParts = contact.name.split(' ');
  const firstName = nameParts[0] || '';
  const lastName = nameParts.slice(1).join(' ') || '';

  return (
    <Card
      key={contact.id}
      className="transition-shadow hover:shadow-md cursor-pointer"
      onClick={() => onView(contact)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start space-x-4">
            <Avatar className="h-12 w-12">
              {contact.email ? (
                <AvatarImage
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(contact.name)}&background=A78BFA&color=ffffff`}
                />
              ) : null}
              <AvatarFallback>
                {firstName[0]}
                {lastName ? lastName[0] : ''}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1">
              <div className="mb-1 flex items-center space-x-2">
                <h4 className="text-lg font-semibold">
                  {contact.name}
                </h4>
                {contact.userType && (
                  <Badge
                    className={getUserTypeColor(
                      contact.userType || ''
                    )}
                  >
                    {contact.userType}
                  </Badge>
                )}
                {contact.active !== undefined && (
                  <StatusBadge status={contact.active} type="status" />
                )}
              </div>

              <div className="mb-2 flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Mail className="h-3 w-3" />
                  <span>{contact.email}</span>
                </div>
                {contact.phoneNumber && (
                  <div className="flex items-center space-x-1">
                    <Phone className="h-3 w-3" />
                    <span>{contact.phoneNumber}</span>
                  </div>
                )}
                {contact.address && (
                  <div className="flex items-center space-x-1">
                    <Building className="h-3 w-3" />
                    <span>{contact.address}</span>
                  </div>
                )}
              </div>

              {contact.notes && (
                <div className="flex items-center space-x-1 text-sm text-muted-foreground">
                  <MessageSquare className="h-3 w-3 flex-shrink-0" />
                  <ClippedText text={contact.notes} maxWidth="200px" />
                </div>
              )}

              <div className="mb-3 flex items-center space-x-4 text-xs text-muted-foreground">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-3 w-3" />
                  <span>
                    Created:{' '}
                    {formatDate(contact.createdAt)}
                  </span>
                </div>
                {contact.updatedAt && (
                  <div className="flex items-center space-x-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      Updated:{' '}
                      {formatDate(contact.updatedAt)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
                {contact.sourceType && (
                  <div className="flex items-center space-x-1">
                    <Share2 className="h-3 w-3" />
                    <span>{contact.sourceType}</span>
                  </div>
                )}
              </div>

              <div className="mb-3 flex flex-wrap items-center gap-2">
                {contact.tags && (
                  <div className="flex flex-wrap gap-1">
                    {processTags(contact.tags).map((tag, index) => (
                      <Badge
                        key={index}
                        variant="outline"
                        className={cn("text-xs", getColorForValue(tag))}
                      >
                        <Tag className="mr-1 h-2 w-2" />
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center space-x-2">
            {/* NEW LEAD COUNT DISPLAY - Only show if leadCount exists */}
            {contact.leadCount !== undefined && (
              <div className="flex-shrink-0 text-center mr-2 p-2 border rounded-md">
                <div className="text-lg font-bold text-blue-600">
                  {contact.leadCount}
                </div>
                <div className="text-xs text-muted-foreground">
                  {t('contacts.leads', 'Leads')}
                </div>
              </div>
            )}
            <DropdownMenu open={openDropdownContactId === contact.id} onOpenChange={(open) => setOpenDropdownContactId(open ? contact.id : null)}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:bg-muted hover:text-foreground"
                  onClick={(e) => {
                    e.stopPropagation();
                    setOpenDropdownContactId(openDropdownContactId === contact.id ? null : contact.id);
                  }}
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40">
                <DropdownMenuItem
                  onClick={() => onView(contact)}
                  className="cursor-pointer"
                >
                  <Eye className="mr-2 h-4 w-4" />
                  <span>{t('contacts.view')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(contact);
                  }}
                  className="cursor-pointer"
                >
                  <Edit className="mr-2 h-4 w-4" />
                  <span>{t('contacts.edit')}</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onDelete(contact);
                  }}
                  className="cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50"
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  <span>{t('contacts.delete')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
