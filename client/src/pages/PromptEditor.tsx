import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { trpc } from '@/lib/trpc';
import { toast } from 'sonner';
import { Save, Plus, Trash2, Copy } from 'lucide-react';

export default function PromptEditor() {
  const [activeTab, setActiveTab] = useState<'prompts' | 'skills'>('prompts');
  const [selectedPromptId, setSelectedPromptId] = useState<number | null>(null);
  const [selectedSkillId, setSelectedSkillId] = useState<number | null>(null);
  const [editingPrompt, setEditingPrompt] = useState<{
    id?: number;
    name: string;
    content: string;
    agentType: string;
  } | null>(null);
  const [editingSkill, setEditingSkill] = useState<{
    id?: number;
    name: string;
    description: string;
    content: string;
  } | null>(null);

  // Prompts queries
  const { data: prompts = [], isLoading: promptsLoading } = trpc.prompts.list.useQuery();
  const createPrompt = trpc.prompts.create.useMutation();
  const updatePrompt = trpc.prompts.update.useMutation();
  const deletePrompt = trpc.prompts.delete.useMutation();

  // Skills queries
  const { data: skills = [], isLoading: skillsLoading } = trpc.skills.list.useQuery();
  const createSkill = trpc.skills.create.useMutation();
  const updateSkill = trpc.skills.update.useMutation();
  const deleteSkill = trpc.skills.delete.useMutation();

  // Prompt handlers
  const handleSavePrompt = async () => {
    if (!editingPrompt?.name || !editingPrompt?.content) {
      toast.error('Name and content are required');
      return;
    }

    try {
      if (editingPrompt.id) {
        await updatePrompt.mutateAsync({
          id: editingPrompt.id,
          promptName: editingPrompt.name,
          promptContent: editingPrompt.content,
          isActive: true
        });
        toast.success('Prompt updated successfully');
      } else {
        await createPrompt.mutateAsync({
          promptName: editingPrompt.name,
          promptContent: editingPrompt.content,
          promptType: (editingPrompt.agentType as any) || 'custom'
        });
        toast.success('Prompt created successfully');
      }
      setEditingPrompt(null);
      setSelectedPromptId(null);
    } catch (error) {
      toast.error('Failed to save prompt');
    }
  };

  const handleDeletePrompt = async (id: number) => {
    try {
      await deletePrompt.mutateAsync({ id });
      toast.success('Prompt deleted successfully');
      setSelectedPromptId(null);
    } catch (error) {
      toast.error('Failed to delete prompt');
    }
  };

  // Skill handlers
  const handleSaveSkill = async () => {
    if (!editingSkill?.name || !editingSkill?.content) {
      toast.error('Name and content are required');
      return;
    }

    try {
      if (editingSkill.id) {
        await updateSkill.mutateAsync({
          id: editingSkill.id,
          skillName: editingSkill.name,
          skillContent: editingSkill.content,
          skillVersion: '1.0',
          isActive: true
        });
        toast.success('Skill updated successfully');
      } else {
        await createSkill.mutateAsync({
          skillName: editingSkill.name,
          skillContent: editingSkill.content,
          skillVersion: '1.0'
        });
        toast.success('Skill created successfully');
      }
      setEditingSkill(null);
      setSelectedSkillId(null);
    } catch (error) {
      toast.error('Failed to save skill');
    }
  };

  const handleDeleteSkill = async (id: number) => {
    try {
      await deleteSkill.mutateAsync({ id });
      toast.success('Skill deleted successfully');
      setSelectedSkillId(null);
    } catch (error) {
      toast.error('Failed to delete skill');
    }
  };

  const handleCopyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Prompt & Skill Editor</h1>
        <p className="text-muted-foreground">Manage LLM prompts and agent skills</p>
      </div>

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'prompts' | 'skills')}>
        <TabsList>
          <TabsTrigger value="prompts">Prompts</TabsTrigger>
          <TabsTrigger value="skills">Skills</TabsTrigger>
        </TabsList>

        {/* Prompts Tab */}
        <TabsContent value="prompts" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Prompts List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Prompts</CardTitle>
                <CardDescription>Select or create a prompt</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={() => setEditingPrompt({ name: '', content: '', agentType: '' })}
                  className="w-full"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Prompt
                </Button>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {promptsLoading ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : prompts.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No prompts yet</p>
                  ) : (
                    prompts.map((prompt) => (
                      <button
                        key={prompt.id}
                        onClick={() => {
                          setSelectedPromptId(prompt.id);
                          setEditingPrompt({
                            id: prompt.id,
                            name: prompt.promptName,
                            content: prompt.promptContent,
                            agentType: prompt.promptType || ''
                          });
                        }}
                        className={`w-full text-left p-2 rounded border transition-colors ${
                          selectedPromptId === prompt.id
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-border hover:border-cyan-500/50'
                        }`}
                      >
                        <p className="font-medium text-sm">{prompt.promptName}</p>
                        <p className="text-xs text-muted-foreground">{prompt.promptType}</p>
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Prompt Editor */}
            {editingPrompt && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>
                    {editingPrompt.id ? 'Edit Prompt' : 'New Prompt'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Name</Label>
                    <Input
                      value={editingPrompt.name}
                      onChange={(e) =>
                        setEditingPrompt({ ...editingPrompt, name: e.target.value })
                      }
                      placeholder="e.g., Strategy Analysis Prompt"
                    />
                  </div>

                  <div>
                    <Label>Agent Type</Label>
                    <Input
                      value={editingPrompt.agentType}
                      onChange={(e) =>
                        setEditingPrompt({ ...editingPrompt, agentType: e.target.value })
                      }
                      placeholder="e.g., Strategy Dev, Backtesting"
                    />
                  </div>

                  <div>
                    <Label>Content</Label>
                    <Textarea
                      value={editingPrompt.content}
                      onChange={(e) =>
                        setEditingPrompt({ ...editingPrompt, content: e.target.value })
                      }
                      placeholder="Enter the prompt content..."
                      rows={10}
                      className="font-mono text-sm"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleSavePrompt}
                      disabled={createPrompt.isPending || updatePrompt.isPending}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save Prompt
                    </Button>
                    {editingPrompt.id && (
                      <Button
                        onClick={() => handleDeletePrompt(editingPrompt.id!)}
                        variant="destructive"
                        disabled={deletePrompt.isPending}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    )}
                    <Button
                      onClick={() => handleCopyToClipboard(editingPrompt.content)}
                      variant="outline"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      onClick={() => setEditingPrompt(null)}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        {/* Skills Tab */}
        <TabsContent value="skills" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Skills List */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>Skills</CardTitle>
                <CardDescription>Select or create a skill</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  onClick={() => setEditingSkill({ name: '', description: '', content: '' })}
                  className="w-full"
                  variant="outline"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  New Skill
                </Button>

                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {skillsLoading ? (
                    <p className="text-sm text-muted-foreground">Loading...</p>
                  ) : skills.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No skills yet</p>
                  ) : (
                    skills.map((skill) => (
                      <button
                        key={skill.id}
                        onClick={() => {
                          setSelectedSkillId(skill.id);
                          setEditingSkill({
                            id: skill.id,
                            name: skill.skillName,
                            description: '',
                            content: skill.skillContent
                          });
                        }}
                        className={`w-full text-left p-2 rounded border transition-colors ${
                          selectedSkillId === skill.id
                            ? 'border-purple-500 bg-purple-500/10'
                            : 'border-border hover:border-purple-500/50'
                        }`}
                      >
                        <p className="font-medium text-sm">{skill.skillName}</p>
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          v{skill.skillVersion}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Skill Editor */}
            {editingSkill && (
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>
                    {editingSkill.id ? 'Edit Skill' : 'New Skill'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Name</Label>
                    <Input
                      value={editingSkill.name}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, name: e.target.value })
                      }
                      placeholder="e.g., Market Analysis Skill"
                    />
                  </div>

                  <div>
                    <Label>Description</Label>
                    <Input
                      value={editingSkill.description}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, description: e.target.value })
                      }
                      placeholder="Brief description of the skill"
                    />
                  </div>

                  <div>
                    <Label>Content (SKILL.md)</Label>
                    <Textarea
                      value={editingSkill.content}
                      onChange={(e) =>
                        setEditingSkill({ ...editingSkill, content: e.target.value })
                      }
                      placeholder="Enter the SKILL.md content..."
                      rows={10}
                      className="font-mono text-sm"
                    />
                  </div>

                  <div className="flex gap-2">
                    <Button
                      onClick={handleSaveSkill}
                      disabled={createSkill.isPending || updateSkill.isPending}
                    >
                      <Save className="w-4 h-4 mr-2" />
                      Save Skill
                    </Button>
                    {editingSkill.id && (
                      <Button
                        onClick={() => handleDeleteSkill(editingSkill.id!)}
                        variant="destructive"
                        disabled={deleteSkill.isPending}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    )}
                    <Button
                      onClick={() => handleCopyToClipboard(editingSkill.content)}
                      variant="outline"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copy
                    </Button>
                    <Button
                      onClick={() => setEditingSkill(null)}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
