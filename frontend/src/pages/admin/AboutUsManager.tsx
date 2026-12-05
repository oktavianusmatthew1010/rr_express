import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Save, RefreshCw, Image, FileText, Target, Eye, Award, Users, Lightbulb, Settings, Globe, Brain } from "lucide-react";
import { toast } from "sonner";

interface AboutUsSection {
  id: number;
  section_key: string;
  title?: string;
  content?: string;
  data?: any;
  image_url?: string;
  updated_at?: string;
}

const iconMap = {
  Lightbulb,
  Target,
  Users,
  Award,
  Brain,
  Settings,
  Globe,
};

const AboutUsManager = () => {
  const [sections, setSections] = useState<AboutUsSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});

  const fetchSections = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/about_us?limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      const items: AboutUsSection[] = result?.items || [];
      setSections(items);

      // Initialize form data
      const initialData: Record<string, any> = {};
      items.forEach((section) => {
        if (section.section_key === 'values' || section.section_key === 'expertise' || section.section_key === 'milestones') {
          initialData[section.section_key] = section.data || [];
        } else {
          initialData[section.section_key] = {
            title: section.title || '',
            content: section.content || '',
            image_url: section.image_url || '',
          };
        }
      });
      setFormData(initialData);
    } catch (err) {
      console.error("Failed to fetch about us sections:", err);
      toast.error("Failed to load about us content");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const promises = sections.map(async (section) => {
        let updateData: any = {};

        if (section.section_key === 'values' || section.section_key === 'expertise' || section.section_key === 'milestones') {
          updateData.data = formData[section.section_key];
        } else {
          updateData = {
            ...formData[section.section_key],
            updated_at: new Date().toISOString(),
          };
        }

        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/about_us/${section.id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(updateData),
        });

        if (!response.ok) {
          throw new Error(`Failed to update ${section.section_key}: ${response.status}`);
        }

        return response.json();
      });

      await Promise.all(promises);
      toast.success("About Us content saved successfully!");
      fetchSections();
    } catch (err) {
      toast.error("Failed to save about us content");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const updateFormData = (sectionKey: string, field: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [sectionKey]: {
        ...prev[sectionKey],
        [field]: value,
      },
    }));
  };

  const updateArrayData = (sectionKey: string, index: number, field: string, value: string | string[]) => {
    setFormData((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].map((item: any, i: number) =>
        i === index ? { ...item, [field]: value } : item
      ),
    }));
  };

  const addArrayItem = (sectionKey: string, template: any) => {
    setFormData((prev) => ({
      ...prev,
      [sectionKey]: [...(prev[sectionKey] || []), template],
    }));
  };

  const removeArrayItem = (sectionKey: string, index: number) => {
    setFormData((prev) => ({
      ...prev,
      [sectionKey]: prev[sectionKey].filter((_: any, i: number) => i !== index),
    }));
  };

  if (loading) {
    return (
      <div>
        <SEO noindex />
        <h1 className="text-2xl font-bold text-ink mb-6">About Us Manager</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="glass-panel rounded-2xl animate-pulse">
              <CardHeader>
                <div className="h-5 w-32 bg-periwinkle-deep rounded" />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="h-10 bg-periwinkle rounded" />
                  <div className="h-20 bg-periwinkle rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-ink">About Us Manager</h1>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchSections} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            <Save className="w-4 h-4 mr-2" />
            {saving ? 'Saving...' : 'Save All'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="hero" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="hero">Hero</TabsTrigger>
          <TabsTrigger value="mission">Mission</TabsTrigger>
          <TabsTrigger value="vision">Vision</TabsTrigger>
          <TabsTrigger value="values">Values</TabsTrigger>
          <TabsTrigger value="expertise">Expertise</TabsTrigger>
          <TabsTrigger value="milestones">Milestones</TabsTrigger>
          <TabsTrigger value="hero_image">Hero Image</TabsTrigger>
        </TabsList>

        {/* Hero Section */}
        <TabsContent value="hero">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Hero Section
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Title</label>
                <Input
                  value={formData.hero?.title || ''}
                  onChange={(e) => updateFormData('hero', 'title', e.target.value)}
                  placeholder="About RR Express"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Description</label>
                <Textarea
                  value={formData.hero?.content || ''}
                  onChange={(e) => updateFormData('hero', 'content', e.target.value)}
                  placeholder="We're a team of AI engineers..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Mission Section */}
        <TabsContent value="mission">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Mission
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Title</label>
                <Input
                  value={formData.mission?.title || ''}
                  onChange={(e) => updateFormData('mission', 'title', e.target.value)}
                  placeholder="Our Mission"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Content</label>
                <Textarea
                  value={formData.mission?.content || ''}
                  onChange={(e) => updateFormData('mission', 'content', e.target.value)}
                  placeholder="To empower businesses..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vision Section */}
        <TabsContent value="vision">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Vision
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Title</label>
                <Input
                  value={formData.vision?.title || ''}
                  onChange={(e) => updateFormData('vision', 'title', e.target.value)}
                  placeholder="Our Vision"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Content</label>
                <Textarea
                  value={formData.vision?.content || ''}
                  onChange={(e) => updateFormData('vision', 'content', e.target.value)}
                  placeholder="To be the leading technology..."
                  rows={4}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Values Section */}
        <TabsContent value="values">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Core Values
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(formData.values || []).map((value: any, index: number) => (
                <div key={index} className="border border-hairline-variant/60 bg-periwinkle rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Value {index + 1}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeArrayItem('values', index)}
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Icon</label>
                      <Input
                        value={value.icon || ''}
                        onChange={(e) => updateArrayData('values', index, 'icon', e.target.value)}
                        placeholder="Lightbulb"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Title</label>
                      <Input
                        value={value.title || ''}
                        onChange={(e) => updateArrayData('values', index, 'title', e.target.value)}
                        placeholder="Innovation First"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Description</label>
                      <Input
                        value={value.desc || ''}
                        onChange={(e) => updateArrayData('values', index, 'desc', e.target.value)}
                        placeholder="We stay at the forefront..."
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() => addArrayItem('values', { icon: '', title: '', desc: '' })}
              >
                Add Value
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expertise Section */}
        <TabsContent value="expertise">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5" />
                Expertise Areas
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(formData.expertise || []).map((expertise: any, index: number) => (
                <div key={index} className="border border-hairline-variant/60 bg-periwinkle rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Expertise {index + 1}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeArrayItem('expertise', index)}
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Icon</label>
                      <Input
                        value={expertise.icon || ''}
                        onChange={(e) => updateArrayData('expertise', index, 'icon', e.target.value)}
                        placeholder="Brain"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Title</label>
                      <Input
                        value={expertise.title || ''}
                        onChange={(e) => updateArrayData('expertise', index, 'title', e.target.value)}
                        placeholder="Artificial Intelligence"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-ink mb-1">Items (comma-separated)</label>
                    <Input
                      value={(expertise.items || []).join(', ')}
                      onChange={(e) => updateArrayData('expertise', index, 'items', e.target.value.split(',').map((s: string) => s.trim()))}
                      placeholder="Machine Learning, Deep Learning, NLP"
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() => addArrayItem('expertise', { icon: '', title: '', items: [] })}
              >
                Add Expertise
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Milestones Section */}
        <TabsContent value="milestones">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                Milestones
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {(formData.milestones || []).map((milestone: any, index: number) => (
                <div key={index} className="border border-hairline-variant/60 bg-periwinkle rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Milestone {index + 1}</h4>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeArrayItem('milestones', index)}
                    >
                      Remove
                    </Button>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Year</label>
                      <Input
                        value={milestone.year || ''}
                        onChange={(e) => updateArrayData('milestones', index, 'year', e.target.value)}
                        placeholder="2023"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-ink mb-1">Event</label>
                      <Input
                        value={milestone.event || ''}
                        onChange={(e) => updateArrayData('milestones', index, 'event', e.target.value)}
                        placeholder="Launched new product..."
                      />
                    </div>
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() => addArrayItem('milestones', { year: '', event: '' })}
              >
                Add Milestone
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Hero Image Section */}
        <TabsContent value="hero_image">
          <Card className="glass-panel rounded-2xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Image className="w-5 h-5" />
                Hero Image
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-ink mb-2">Image URL</label>
                <Input
                  value={formData.hero_image?.image_url || ''}
                  onChange={(e) => updateFormData('hero_image', 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              {formData.hero_image?.image_url && (
                <div>
                  <label className="block text-sm font-medium text-ink mb-2">Preview</label>
                  <img
                    src={formData.hero_image.image_url}
                    alt="Hero preview"
                    className="max-w-md h-auto rounded-lg border border-hairline-variant"
                  />
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AboutUsManager;
