import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllUsers, promoteUserToAdmin, deleteUser } from '../../redux/slices/adminSlice';
import { useNavigate } from 'react-router-dom';
import {
  MagnifyingGlassIcon,
  TrashIcon,
  ShieldCheckIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/LoadingSpinner';
import ConfirmationModal from '../../components/ConfirmationModal';
import PageHeader from '../../components/PageHeader';
import EmptyState from '../../components/EmptyState';

const AdminUsers = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { users, loading } = useSelector((state) => state.admin);
  const { isAuthenticated, role } = useSelector((state) => state.auth);

  const [search, setSearch] = useState('');
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return navigate('/login');
    if (role !== 'admin') return navigate('/user/dashboard');
    dispatch(fetchAllUsers());
  }, [dispatch, navigate, isAuthenticated, role]);

  const handlePromote = (id) => {
    dispatch(promoteUserToAdmin(id))
      .unwrap()
      .then(() => {
        toast.success('User promoted to admin successfully');
        dispatch(fetchAllUsers());
      })
      .catch((err) => toast.error(err.message || 'Failed to promote user'));
  };

  const handleDelete = (id) => {
    dispatch(deleteUser(id))
      .unwrap()
      .then(() => {
        toast.success('User deleted successfully');
        dispatch(fetchAllUsers());
        setIsDeleteModalOpen(false);
      })
      .catch((err) => toast.error(err.message || 'Failed to delete user'));
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const openDeleteModal = (u) => {
    setSelectedUser(u);
    setIsDeleteModalOpen(true);
  };

  return (
    <div>
      <PageHeader
        title="User Management"
        subtitle="Search, promote and remove registered users."
        actions={<span className="badge-neutral">{filteredUsers.length} of {users.length} users</span>}
      />

      <div className="relative mb-6 max-w-md">
        <label htmlFor="user-search" className="sr-only">Search users</label>
        <MagnifyingGlassIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" aria-hidden="true" />
        <input
          id="user-search"
          type="search"
          placeholder="Search users by name or email..."
          className="input pl-11"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          icon={<UsersIcon className="h-7 w-7" />}
          title="No users found"
          message="No users match your search criteria."
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">User</th>
                <th scope="col">Email</th>
                <th scope="col">Role</th>
                <th scope="col">Status</th>
                <th scope="col">Joined</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((u) => (
                <tr key={u._id}>
                  <td className="whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {u.avatar ? (
                        <img className="h-9 w-9 rounded-full object-cover" src={u.avatar} alt={u.name} />
                      ) : (
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700" aria-hidden="true">
                          {(u.name || '?').charAt(0).toUpperCase()}
                        </span>
                      )}
                      <span className="font-medium text-slate-900">{u.name}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap text-slate-500">{u.email}</td>
                  <td>
                    <span className={u.role === 'admin' ? 'badge-progress' : 'badge-neutral'}>{u.role}</span>
                  </td>
                  <td>
                    <span className={u.isVerified ? 'badge-resolved' : 'badge-pending'}>
                      {u.isVerified ? 'Verified' : 'Pending'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap text-slate-500">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handlePromote(u._id)}
                          className="btn-secondary btn-sm"
                          title="Promote to Admin"
                        >
                          <ShieldCheckIcon className="h-4 w-4" aria-hidden="true" />
                          Promote
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openDeleteModal(u)}
                        className="btn-danger btn-sm"
                        title="Delete User"
                      >
                        <TrashIcon className="h-4 w-4" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={() => handleDelete(selectedUser?._id)}
        title="Confirm User Deletion"
        message={`Are you sure you want to delete ${selectedUser?.name}? This action cannot be undone.`}
        confirmText="Delete User"
        cancelText="Cancel"
        danger={true}
      />
    </div>
  );
};

export default AdminUsers;
