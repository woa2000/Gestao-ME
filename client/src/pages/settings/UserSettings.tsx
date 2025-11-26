import { MainLayout } from "@/components/layout/MainLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Mail, Shield, MoreHorizontal, Trash2 } from "lucide-react";
import userAvatar from "@assets/generated_images/professional_headshot_of_a_business_user.png";

const users = [
  {
    id: 1,
    name: "Ana Silva",
    email: "ana@minhaempresa.com",
    role: "Admin",
    status: "active",
    lastAccess: "Hoje, 10:30",
    avatar: userAvatar
  },
  {
    id: 2,
    name: "Carlos Oliveira",
    email: "carlos@minhaempresa.com",
    role: "Financeiro",
    status: "active",
    lastAccess: "Ontem, 15:45",
    avatar: null
  },
  {
    id: 3,
    name: "Mariana Santos",
    email: "mariana@minhaempresa.com",
    role: "Vendas",
    status: "pending",
    lastAccess: "-",
    avatar: null
  }
];

export default function UserSettings() {
  return (
    <MainLayout title="Usuários e Permissões">
      <div className="max-w-5xl space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-lg font-medium">Membros da Equipe</h2>
            <p className="text-sm text-muted-foreground">Gerencie quem tem acesso à plataforma.</p>
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" /> Convidar Usuário
          </Button>
        </div>

        <Card>
          <CardContent className="p-0 overflow-hidden">
            <Table>
              <TableHeader className="bg-secondary/50">
                <TableRow>
                  <TableHead className="w-[300px]">Usuário</TableHead>
                  <TableHead>Função</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Último Acesso</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="h-9 w-9">
                          {user.avatar && <AvatarImage src={user.avatar} />}
                          <AvatarFallback>{user.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div>
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2 text-sm">
                        <Shield className="h-3 w-3 text-muted-foreground" />
                        {user.role}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge 
                        variant={user.status === 'active' ? "default" : "secondary"}
                        className={user.status === 'active' ? "bg-green-100 text-green-700 hover:bg-green-100" : ""}
                      >
                        {user.status === 'active' ? 'Ativo' : 'Pendente'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {user.lastAccess}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </MainLayout>
  );
}