'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { getMemorials } from '@/lib/data';
import { deleteMemorial } from '@/lib/actions';
import type { Memorial } from '@/lib/definitions';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { MoreHorizontal, PlusCircle, Trash2, Edit, ExternalLink } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Loading from '@/app/loading';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function AdminPage() {
  const [memorials, setMemorials] = useState<Memorial[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [memorialToDelete, setMemorialToDelete] = useState<Memorial | null>(null);
  const { toast } = useToast();

  const fetchMemorials = async () => {
    setIsLoading(true);
    const data = await getMemorials();
    setMemorials(data);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchMemorials();
  }, []);

  const handleDeleteClick = (memorial: Memorial) => {
    setMemorialToDelete(memorial);
  };
  
  const handleConfirmDelete = async () => {
    if (!memorialToDelete) return;
    
    setIsDeleting(true);
    const result = await deleteMemorial(memorialToDelete.id, memorialToDelete.imagePath, memorialToDelete.gallery);
    setIsDeleting(false);

    if (result?.message) {
      toast({
        variant: 'destructive',
        title: 'Deletion Failed',
        description: result.message,
      });
    } else {
      toast({
        title: 'Memorial Deleted',
        description: `${memorialToDelete.firstName} ${memorialToDelete.lastName} has been removed.`,
      });
      fetchMemorials(); // Refresh the list
    }
    setMemorialToDelete(null);
  };

  if (isLoading) {
    return <Loading />;
  }

  return (
    <div className="container mx-auto py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold font-headline">Admin Panel</h1>
        <Button asChild>
          <Link href="/admin/create">
            <PlusCircle />
            <span>Create Memorial</span>
          </Link>
        </Button>
      </div>

      <div className="border rounded-lg">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[80px]">Photo</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Dates</TableHead>
              <TableHead>City</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {memorials.length > 0 ? (
              memorials.map((memorial) => (
                <TableRow key={memorial.id}>
                  <TableCell>
                    <Image
                      src={memorial.imageUrl}
                      alt={`Photo of ${memorial.firstName}`}
                      width={50}
                      height={50}
                      className="rounded-full aspect-square object-cover"
                    />
                  </TableCell>
                  <TableCell className="font-medium">{memorial.firstName} {memorial.lastName}</TableCell>
                  <TableCell>{memorial.birthDate} - {memorial.deathDate}</TableCell>
                  <TableCell>{memorial.city}</TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                           <Link href={`/memorial/${memorial.id}`} target="_blank">
                            <ExternalLink /> View Public Page
                           </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                           <Link href={`/admin/edit/${memorial.id}`}>
                            <Edit /> Edit
                           </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleDeleteClick(memorial)} className="text-destructive focus:text-destructive">
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={5} className="text-center h-24">No memorials found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <AlertDialog open={!!memorialToDelete} onOpenChange={(open) => !open && setMemorialToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the memorial for <span className="font-bold">{memorialToDelete?.firstName} {memorialToDelete?.lastName}</span> and all associated images from the database.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete} disabled={isDeleting} className="bg-destructive hover:bg-destructive/90">
              {isDeleting ? 'Deleting...' : 'Yes, delete it'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
