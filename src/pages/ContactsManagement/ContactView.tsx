import React, { useState, useEffect, useRef, useCallback } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/Tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/Button";
import GradientArrowLeft from "@/components/ui/GradientArrowLeft";
import { Card, CardContent } from "@/components/ui/Card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/Badge";
import { Mail, Phone, Building, Tag, Users, Calendar, User, MapPin, Loader2, Search, Edit } from "lucide-react";
import type { Contact } from "@/types/contact-types";
import ContactService from "@/services/contact-service";
import { useToast } from "@/contexts/ToastContext";
import { useTranslation } from "react-i18next";
import { cn, processTags } from "@/lib/utils";
import { ContactViewSkeleton } from "@/components/ui/ContactViewSkeleton";
import { getColorForValue, getUserTypeColor } from '@/utils/badge-colors';
import { Input } from "@/components/ui/Input";
import { apiClient } from "@/lib/api-client";
import type { ApiError } from "@/lib/api-client";
import type { Lead, LeadsPaginationData } from "@/types/lead-types";
import { Skeleton } from "@/components/ui/Skeleton";
import { NoDataAvailable } from '@/components/ui/NoDataAvailable';
import { formatDate } from "@/utils/timeZoneUtils";

interface ApiResponse {
  staticFields: {
    Name?: string;
    Email?: string;
    Phone?: string;
    Address?: string;
    'Source Type'?: string;
    'User Type'?: string;
    Tags?: string[] | string; // Can be an array or a comma-separated string
    Notes?: string;
  };
  dynamicFields: Record<string, string>;
}

interface Props {
  contactId: number;
  onClose: () => void;
  onEdit: () => void;

}

export const ContactView = ({ contactId, onClose, onEdit }: Props) => {
  const [contactData, setContactData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [leadsLoading, setLeadsLoading] = useState(true);
  const [leadsError, setLeadsError] = useState<string | null>(null);
  const { error: showError } = useToast();
  const { t } = useTranslation('modules');
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(0);
  const leadsPerPage = 15;
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const observerTarget = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [leadCount, setLeadCount] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [contactId]);

  useEffect(() => {
    const fetchContact = async () => {
      try {
        setLoading(true);
        const data = await ContactService.getContactViewById(contactId);
        setContactData(data);
        setLeadCount(data?.leadCount);
      } catch (err) {
        showError("Error", "Failed to load contact details");
      } finally {
        setLoading(false);
      }
    };

    fetchContact();
  }, [contactId, showError]);

  const fetchLeads = useCallback(async (pageToLoad: number, isInitial: boolean) => {
    if (!contactData) return;

    if (isInitial) {
      setLeadsLoading(true);
    } else {
      setIsLoadingMore(true);
    }
    setLeadsError(null);
    try {
      const phone = contactData.staticFields.Phone;
      const email = contactData.staticFields.Email;

      if (!phone && !email) {
        setLeads([]);
        setHasMore(false);
        setLeadsLoading(false);
        setIsLoadingMore(false);
        return;
      }

      const params = new URLSearchParams();
      if (phone) params.append('phone', phone);
      if (email) params.append('email', email);
      params.append('page', pageToLoad.toString());
      params.append('size', leadsPerPage.toString());
      if (searchTerm) params.append('search', searchTerm);
      params.append('sort', 'createdAt');
      params.append('order', 'desc');

      const endpoint = `/api/v1/tenants/leads/contact?${params.toString()}`;
      const response = await apiClient.get<LeadsPaginationData>(endpoint);

      if (response.success && response.data) {
        setLeads(prevLeads => isInitial ? response.data.content : [...prevLeads, ...response.data.content]);
        setHasMore(response.data.hasNext);
      } else {
        const errorMessage = response.message || "Failed to load leads";
        setLeadsError(errorMessage);
        showError("Error", errorMessage);
      }
    } catch (err) {
      const errorMessage = (err as ApiError).message || "Failed to load leads";
      setLeadsError(errorMessage);
      showError("Error", errorMessage);
    } finally {
      setLeadsLoading(false);
      setIsLoadingMore(false);
    }
  }, [contactData, leadsPerPage, searchTerm, showError]);

  useEffect(() => {
    if (leadCount !== undefined) {
      setLeads([]);
      setCurrentPage(0);
      setHasMore(true);
      fetchLeads(0, true);
    }
  }, [searchTerm, leadCount, fetchLeads]);

  const loadMoreLeads = useCallback(() => {
    if (!isLoadingMore && hasMore && !leadsLoading) {
      const nextPage = currentPage + 1;
      setCurrentPage(nextPage);
      fetchLeads(nextPage, false);
    }
  }, [isLoadingMore, hasMore, leadsLoading, currentPage, fetchLeads]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !isLoadingMore && !leadsLoading) {
          loadMoreLeads();
        }
      },
      { threshold: 0.1, rootMargin: '100px' }
    );

    const currentTarget = observerTarget.current;
    if (currentTarget) {
      observer.observe(currentTarget);
    }

    return () => {
      if (currentTarget) {
        observer.unobserve(currentTarget);
      }
    };
  }, [hasMore, isLoadingMore, leadsLoading, loadMoreLeads]);

  useEffect(() => {
    if (!leadsLoading && hasMore && containerRef.current) {
      const { scrollHeight, clientHeight } = containerRef.current;
      if (scrollHeight <= clientHeight) {
        loadMoreLeads();
      }
    }
  }, [leads, leadsLoading, hasMore, loadMoreLeads]);

  const staticFields = contactData?.staticFields || {};
  const dynamicFields = contactData?.dynamicFields || {};

  if (loading) {
    return <ContactViewSkeleton />;
  }

  if (!contactData) {
    return (
      <div className="w-full">
        <Card className="shadow-lg">
          <CardContent className="p-8 text-center">
            <p className="text-gray-500">{t('contactView.contactNotFound')}</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full" ref={topRef}>
      {/* Back Button */}
      {/* <div className="flex justify-end mb-6">
        <Button
          variant="ghost"
          onClick={onClose}
          className="group p-0 h-auto hover:bg-transparent"
        >
          <div className="flex items-center gap-1">
            <GradientArrowLeft className="h-6 w-6" />
            <span className="text-sm font-medium bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent group-hover:from-blue-600 group-hover:to-purple-700 transition-colors">
              {t('contactView.back')}
            </span>
          </div>
        </Button>
      </div> */}

      {/* Main Card */}
      <Card className="shadow-lg">
        {/* Profile Header and Action Buttons */}
        <CardContent className="pt-6 md:pt-8 pl-6 md:pl-8 pr-6 md:pr-8 pb-4 border-b border-gray-100 dark:border-gray-700">
          <div className="flex flex-col md:flex-row items-center md:items-start justify-between">
            <div className="flex items-center gap-4 md:gap-6 flex-1 mb-4 md:mb-0">
              {/* Avatar */}
              <Avatar className="w-16 h-16 md:w-20 md:h-20 flex-shrink-0 border-2 border-primary-500">
                <AvatarImage
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(
                    staticFields.Name || ''
                  )}&background=A78BFA&color=ffffff`}
                  alt={staticFields.Name || ''}
                />
                <AvatarFallback className="bg-primary-500 text-white text-lg md:text-xl font-semibold">
                  {(staticFields.Name || '').split(' ').map(n => n[0]).join('')}
                </AvatarFallback>
              </Avatar>

              {/* Name and Info */}
              <div className="flex-1 text-center md:text-left">
                <div className="flex flex-col md:flex-row items-center md:items-start gap-2 mb-2">
                  <h2 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">{staticFields.Name}</h2>
                  <div className="flex gap-2">
                    {staticFields['User Type'] && (
                      <Badge variant="outline" className={`${getUserTypeColor(staticFields['User Type'] || '')} text-xs px-2 py-1`}>
                        {staticFields['User Type']}
                      </Badge>
                    )}
                  </div>
                </div>
                <p className="text-gray-500 dark:text-gray-400 text-sm">
                  {staticFields['Source Type'] && t('contactView.source', { sourceType: staticFields['Source Type'] })}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-2 w-full md:w-auto">
              <Button
                onClick={onEdit}
                className="rounded-md bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-3 font-medium text-white shadow-md hover:from-blue-600 hover:to-purple-700 hover:shadow-lg"
              >
                <Edit className="mr-2 h-4 w-4 text-white" />
                {t('contacts.edit', 'Edit')}
              </Button>
            </div>
          </div>
        </CardContent>

        {/* Contact Information Summary */}
        <div className="border-t border-gray-100 dark:border-gray-700 p-6 md:p-8">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t('contactView.contactInformation')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-4 gap-x-6">
            <div className="flex items-start">
              <Mail className="w-5 h-5 mr-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('contactView.email')}</p>
                <p className="text-base text-gray-900 dark:text-white">{staticFields.Email}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Phone className="w-5 h-5 mr-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('contactView.phoneNumber')}</p>
                <p className="text-base text-gray-900 dark:text-white">{staticFields.Phone}</p>
              </div>
            </div>
            <div className="flex items-start">
              <Building className="w-5 h-5 mr-3 mt-0.5 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{t('contactView.address')}</p>
                <p className="text-base text-gray-900 dark:text-white">{staticFields.Address}</p>
              </div>
            </div>

          </div>
        </div>

        {/* New Layout for Dynamic Fields and Side Cards */}
        <CardContent className="px-6 md:px-8 pb-6 md:pb-8 pt-0 grid grid-cols-1 lg:grid-cols-3 gap-y-8 gap-x-12">
          {/* Dynamic Fields Section */}
          <div className="lg:col-span-2 space-y-4">
            {leadCount !== undefined ? (
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="details">{t('contactView.details')}</TabsTrigger>
                  <TabsTrigger value="leads">{t('contactView.leads')}</TabsTrigger>
                </TabsList>
                <TabsContent value="details">
                  {Object.keys(dynamicFields).length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                      {Object.entries(dynamicFields).map(([key, value], index) => (
                        <div key={index} className="p-3 rounded-lg transition-colors">
                          <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{key}</p>
                            <div className="text-base text-gray-900 dark:text-white mt-1">
                              {value && String(value).includes(',') ? (
                                <div className="flex flex-wrap gap-1">
                                  {String(value).split(',').map(item => item.trim()).map((item, i) => (
                                    <span key={i} className="text-base text-gray-900 dark:text-white">
                                      {item}{i < String(value).split(',').length - 1 ? ', ' : ''}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                value || <span className="italic text-gray-400 dark:text-gray-500">(not set)</span>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-500 py-10">
                      {t('contactView.noAdditionalDetails')}
                    </div>
                  )}
                </TabsContent>
                <TabsContent value="leads">
                  <div className="p-0">
                    {!leadsError && leads.length > 0 && !leadsLoading && (
                      <div className="relative mb-4">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input
                          placeholder={t('contactView.searchLeads')}
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    )}
                    {leadsError ? (
                      <div className="flex items-center justify-center h-full text-red-500 py-10">
                        Error: {leadsError}
                      </div>
                    ) : leadsLoading ? (
                      <div className="space-y-2">
                        {[...Array(leadsPerPage)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
                      </div>
                    ) : leads.length > 0 ? (
                      <div ref={containerRef} className={cn(
                        "overflow-y-auto",
                        leads.length > 5 && "max-h-[400px]"
                      )}>
                        <div className="min-w-full">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>{t('contactView.name')}</TableHead>
                                <TableHead>{t('contactView.leadEmail')}</TableHead>
                                <TableHead>{t('contactView.leadPhone')}</TableHead>
                                <TableHead>{t('contactView.createdDate')}</TableHead>
                                <TableHead>{t('contactView.leadStatus')}</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {leads.map((lead) => (
                                <TableRow key={lead.id}>
                                  <TableCell>{lead.name}</TableCell>
                                  <TableCell>{lead.email}</TableCell>
                                  <TableCell>{lead.phone}</TableCell>
                                  <TableCell>{lead.createdAt ? formatDate(lead.createdAt) : '-'}</TableCell>
                                  <TableCell>{lead.status}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>
                        <div ref={observerTarget} className="h-20 flex justify-center items-center">
                          {isLoadingMore && (
                            <div className="flex items-center gap-2 text-muted-foreground">
                              <Loader2 className="w-5 h-5 animate-spin" />
                              <span className="text-sm">{t('contactView.loadingMore')}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    ) : searchTerm ? (
                      <NoDataAvailable message={t('contactView.noLeadsFound', { searchTerm })} />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-500 py-10">
                        {t('contactView.noLeadsAssigned')}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>
            ) : (
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">{t('contactView.details')}</h3>
                {Object.keys(dynamicFields).length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                    {Object.entries(dynamicFields).map(([key, value], index) => (
                      <div key={index} className="p-3 rounded-lg transition-colors">
                        <div>
                          <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{key}</p>
                          <div className="text-base text-gray-900 dark:text-white mt-1">
                            {value && String(value).includes(',') ? (
                              <div className="flex flex-wrap gap-1">
                                {String(value).split(',').map(item => item.trim()).map((item, i) => (
                                  <span key={i} className="text-base text-gray-900 dark:text-white">
                                    {item}{i < String(value).split(',').length - 1 ? ', ' : ''}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              value || <span className="italic text-gray-400 dark:text-gray-500">(not set)</span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500 py-10">
                    {t('contactView.noAdditionalDetails')}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Side Cards Column */}
          <div className="lg:col-span-1 space-y-6">
            {/* Tags Card */}
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-2">
                <h4 className="font-semibold text-gray-900 dark:text-white">{t('contactView.tags')}</h4>
                <div className="p-3 min-h-[100px]">
                  {processTags(staticFields.Tags).length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {processTags(staticFields.Tags).map((tag, idx) => (
                        <Badge key={idx} variant="outline" className={cn("text-xs", getColorForValue(tag))}>
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-700 dark:text-gray-300 text-sm">
                      {t('contactView.noTags')}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Notes Card */}
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-2">
                <h4 className="font-semibold text-gray-900 dark:text-white">{t('contactView.notes')}</h4>
                <div className="p-3 min-h-[100px]">
                  <p className="text-gray-700 dark:text-gray-300 text-sm">
                    {staticFields.Notes || t('contactView.noNotes')}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}