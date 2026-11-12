// Copyright (C) 2017-2025 Smart code 203358507

import React from 'react';
import { Navigate, useParams } from 'react-router';

const ManageProfiles = () => {
    const { id } = useParams();

    return (
        <Navigate to={id ? `/settings/manage-profiles/${id}` : '/settings/manage-profiles'} replace={true} />
    );
};

export default ManageProfiles;
