"use client"
import { createUser, getAllUsers } from '@/actions/admin_actions'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import { User } from '@/lib/types'
import { CheckCircle, Edit, LoaderCircle, Plus, Search, Trash2, XCircle } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import {format} from 'date-fns/format'

type Props = {}

export type Role = "User" | "Professional" | "Admin" | "SuperAdmin"


// Mock data - replace with actual API calls
const mockUsers = [
    { id: "1", username: "john_doe", email: "john@example.com", role: "User", isActive: true, createdAt: "2024-01-15" },
    {
        id: "2",
        username: "jane_therapist",
        email: "jane@example.com",
        role: "Professional",
        isActive: true,
        createdAt: "2024-01-10",
    },
    {
        id: "3",
        username: "admin_user",
        email: "admin@example.com",
        role: "Admin",
        isActive: true,
        createdAt: "2024-01-05",
    },
]
type LoaderType = "data"|"form"|""
export default function UserManagement({ }: Props) {
    const [searchTerm, setSearchTerm] = useState("");
    const [loading,setLoading] = useState<{
        type:LoaderType,
        state:boolean
    }>({
        type:"data",
        state:false,
    })
    const [selectedRole, setSelectedRole] = useState<Role>("User");
    const [users,setUsers] = useState<(User&{id:string})[]>([])
    const [formData, setFormData] = useState({
        username: "",
        password: "",
        email: "",
        fullName: "",
        profession: "",
    })
    const toast  = useToast()
    const handleInputChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }))
    }

    const handleRoleChange = (role: Role) => {
        setSelectedRole(role)
        // Clear optional fields when switching to User role
        if (role === "User") {
            setFormData((prev) => ({
                ...prev,
                email: "",
                fullName: "",
                profession: "",
            }))
        }
    }

    function handleLoadingStateChange(type:LoaderType,state:boolean){
        setLoading(prev=>({
            ...prev,
            type,
            state
        }))
    }

    async function handleSubmit() {
        handleLoadingStateChange("form",true)
        // Basic validation
        if (!formData.username || !formData.password) {
            alert("Username and password are required")
            return
        }

        if (selectedRole !== "User") {
            if (!formData.email || !formData.fullName) {
                alert("Email and full name are required for this role")
                return
            }
            if (selectedRole === "Professional" && !formData.profession) {
                alert("Profession is required for Professional role")
                return
            }
        }

        console.log("Creating user:", { ...formData, role: selectedRole })

        try {
            const res = await createUser({...formData,role:selectedRole})
            if(!res) throw new Error();
            toast.showToast({
                title:"Success",
                description:"User created.",
                variant:"success",
            })
        } catch (error) {
            toast.showToast({
                title:"Failure",
                description:"User creation failed.",
                variant:"error",
            })
        }
        handleLoadingStateChange("form",false)
        await getUsers()
    }

    async function getUsers() {
        handleLoadingStateChange("data",true)
        const users = await getAllUsers();
        setUsers(users);
        handleLoadingStateChange("data",false)
    }
    useEffect(()=>{
        getUsers()
    },[])
    return (
        <>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-balance">User Management</h2>
                    <p className="text-muted-foreground">Manage platform users and their roles</p>
                </div>
                <Dialog>
                    <DialogTrigger asChild>
                        <Button className="bg-primary hover:bg-primary/90">
                            <Plus className="mr-2 h-4 w-4" />
                            Add User
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="max-w-md">
                        <DialogHeader>
                            <DialogTitle>Add New User</DialogTitle>
                            <DialogDescription>Create a new user account. Fields marked with * are required.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            {/* Always required fields */}
                            <div className="space-y-2">
                                <Label htmlFor="username">Username *</Label>
                                <Input
                                    id="username"
                                    placeholder="Enter username"
                                    value={formData.username}
                                    onChange={(e) => handleInputChange("username", e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">Password *</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter password"
                                    value={formData.password}
                                    onChange={(e) => handleInputChange("password", e.target.value)}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="role">Role *</Label>
                                <Select value={selectedRole} onValueChange={handleRoleChange}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="User">User</SelectItem>
                                        <SelectItem value="Professional">Professional</SelectItem>
                                        <SelectItem value="Admin">Admin</SelectItem>
                                        <SelectItem value="SuperAdmin">Super Admin</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Conditional fields for non-User roles */}
                            {selectedRole !== "User" && (
                                <>
                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email *</Label>
                                        <Input
                                            id="email"
                                            type="email"
                                            placeholder="Enter email"
                                            value={formData.email}
                                            onChange={(e) => handleInputChange("email", e.target.value)}
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="fullName">Full Name *</Label>
                                        <Input
                                            id="fullName"
                                            placeholder="Enter full name"
                                            value={formData.fullName}
                                            onChange={(e) => handleInputChange("fullName", e.target.value)}
                                        />
                                    </div>

                                    {selectedRole === "Professional" && (
                                        <div className="space-y-2">
                                            <Label htmlFor="profession">Profession *</Label>
                                            <Input
                                                id="profession"
                                                placeholder="Enter profession"
                                                value={formData.profession}
                                                onChange={(e) => handleInputChange("profession", e.target.value)}
                                            />
                                        </div>
                                    )}
                                </>
                            )}

                            <Button className="w-full bg-primary hover:bg-primary/90" onClick={handleSubmit}>
                                Create User
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10"
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Username</TableHead>
                                <TableHead>Email</TableHead>
                                <TableHead>Role</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Created</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {
                                (loading.type=="data" && loading.state)&&(
                                    <TableRow>
                                        <TableCell className='flex items-center justify-center' colSpan={6}>
                                            <LoaderCircle className='animate-spin' size={50}/>
                                        </TableCell>
                                    </TableRow>
                                )
                            }
                            {users.map((user) => (
                                <TableRow key={user.id}>
                                    <TableCell className="font-medium">{user.username}</TableCell>
                                    <TableCell>{user.email}</TableCell>
                                    <TableCell>
                                        <Badge variant={user.role === "Admin" ? "default" : "secondary"}>{user.role}</Badge>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={user.isActive ? "default" : "destructive"}>
                                            {user.isActive ? (
                                                <>
                                                    <CheckCircle className="mr-1 h-3 w-3" />
                                                    Active
                                                </>
                                            ) : (
                                                <>
                                                    <XCircle className="mr-1 h-3 w-3" />
                                                    Inactive
                                                </>
                                            )}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>{format(user.createdAt,"PP")}</TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <Button variant="outline" size="sm">
                                                <Edit className="h-3 w-3" />
                                            </Button>
                                            <Button variant="outline" size="sm">
                                                <Trash2 className="h-3 w-3" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </>
    )
}